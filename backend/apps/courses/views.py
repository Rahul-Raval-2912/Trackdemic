from rest_framework import generics, status, filters, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg
from .models import Course, Category, Enrollment, CourseReview, CourseModule, Lesson
from .serializers import (
    CourseListSerializer, CourseDetailSerializer, CategorySerializer,
    EnrollmentSerializer, CourseReviewSerializer, CourseModuleSerializer,
    CourseCreateUpdateSerializer
)
from apps.users.models import User
from apps.quizzes.models import QuizAttempt
from apps.quizzes.serializers import QuizAttemptSerializer


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    
    def list(self, request, *args, **kwargs):
        try:
            print(f"CategoryListView: Fetching categories, count: {self.queryset.count()}")
            response = super().list(request, *args, **kwargs)
            print(f"CategoryListView: Response data: {response.data}")
            return response
        except Exception as e:
            print(f"CategoryListView: Error occurred: {str(e)}")
            return Response({
                'error': 'Failed to fetch categories',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class CourseListView(generics.ListAPIView):
    queryset = Course.objects.filter(is_active=True)
    serializer_class = CourseListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'difficulty', 'instructor']
    search_fields = ['title', 'description', 'category__name']
    ordering_fields = ['created_at', 'title', 'price', 'duration_hours']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by price range
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        
        return queryset


class CourseDetailView(generics.RetrieveAPIView):
    queryset = Course.objects.filter(is_active=True)
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.AllowAny]


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def enroll_course(request, course_id):
    try:
        course = Course.objects.get(id=course_id, is_active=True)
        
        # Check if already enrolled
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user,
            course=course,
            defaults={'is_active': True}
        )
        
        if not created and enrollment.is_active:
            return Response({
                'message': 'Already enrolled in this course'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if not created:
            enrollment.is_active = True
            enrollment.save()
        
        return Response({
            'message': 'Successfully enrolled in course',
            'enrollment': EnrollmentSerializer(enrollment).data
        }, status=status.HTTP_201_CREATED)
        
    except Course.DoesNotExist:
        return Response({
            'error': 'Course not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def unenroll_course(request, course_id):
    try:
        enrollment = Enrollment.objects.get(
            student=request.user,
            course_id=course_id,
            is_active=True
        )
        enrollment.is_active = False
        enrollment.save()
        
        return Response({
            'message': 'Successfully unenrolled from course'
        }, status=status.HTTP_200_OK)
        
    except Enrollment.DoesNotExist:
        return Response({
            'error': 'Enrollment not found'
        }, status=status.HTTP_404_NOT_FOUND)


class MyEnrollmentsView(generics.ListAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Enrollment.objects.filter(
            student=self.request.user,
            is_active=True
        ).order_by('-enrolled_at')


class CourseReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = CourseReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        course_id = self.kwargs['course_id']
        return CourseReview.objects.filter(course_id=course_id).order_by('-created_at')
    
    def perform_create(self, serializer):
        course_id = self.kwargs['course_id']
        serializer.save(course_id=course_id)


class FacultyCourseListView(generics.ListCreateAPIView):
    serializer_class = CourseListSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'difficulty', 'is_active']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'title']
    ordering = ['-created_at']
    
    def options(self, request, *args, **kwargs):
        response = super().options(request, *args, **kwargs)
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        return response

    def get_queryset(self):
        # Faculty can only see their own courses
        if not self.request.user.is_authenticated:
            return Course.objects.none()
        return Course.objects.filter(instructor=self.request.user)
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CourseCreateUpdateSerializer
        return CourseListSerializer

    def perform_create(self, serializer):
        # Support file uploads via multipart
        serializer.save(instructor=self.request.user)
    
    def list(self, request, *args, **kwargs):
        try:
            return super().list(request, *args, **kwargs)
        except Exception as e:
            return Response({
                'error': 'Failed to fetch courses',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def create(self, request, *args, **kwargs):
        try:
            print(f"FacultyCourseListView create: Request data: {request.data}")
            print(f"FacultyCourseListView create: Request user: {request.user}")
            serializer = self.get_serializer(data=request.data)
            if serializer.is_valid():
                self.perform_create(serializer)
                headers = self.get_success_headers(serializer.data)
                response = Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
                response['Access-Control-Allow-Origin'] = '*'
                return response
            else:
                print(f"FacultyCourseListView create: Validation errors: {serializer.errors}")
                response = Response({
                    'error': 'Validation failed',
                    'details': serializer.errors
                }, status=status.HTTP_400_BAD_REQUEST)
                response['Access-Control-Allow-Origin'] = '*'
                return response
        except Exception as e:
            print(f"FacultyCourseListView create: Exception: {str(e)}")
            response = Response({
                'error': 'Failed to create course',
                'detail': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            response['Access-Control-Allow-Origin'] = '*'
            return response


class FacultyCourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Course.objects.filter(instructor=self.request.user)

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return CourseCreateUpdateSerializer
        return CourseDetailSerializer


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def faculty_course_students(request, course_id):
    """Get all students enrolled in a faculty's course"""
    try:
        course = Course.objects.get(id=course_id, instructor=request.user)
        enrollments = Enrollment.objects.filter(course=course, is_active=True)
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def faculty_add_student_to_course(request, course_id):
    """Add a student to faculty's course"""
    try:
        course = Course.objects.get(id=course_id, instructor=request.user)
        student_id = request.data.get('student_id')
        
        if not student_id:
            return Response({'error': 'Student ID is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        student = User.objects.get(id=student_id, user_type='student')
        
        enrollment, created = Enrollment.objects.get_or_create(
            student=student,
            course=course,
            defaults={'is_active': True}
        )
        
        if not created and enrollment.is_active:
            return Response({'message': 'Student already enrolled'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not created:
            enrollment.is_active = True
            enrollment.save()
        
        return Response({
            'message': 'Student added to course successfully',
            'enrollment': EnrollmentSerializer(enrollment).data
        }, status=status.HTTP_201_CREATED)
        
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    except User.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def faculty_remove_student_from_course(request, course_id, student_id):
    """Remove a student from faculty's course"""
    try:
        course = Course.objects.get(id=course_id, instructor=request.user)
        enrollment = Enrollment.objects.get(
            course=course,
            student_id=student_id,
            is_active=True
        )
        enrollment.is_active = False
        enrollment.save()
        
        return Response({'message': 'Student removed from course successfully'})
        
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)
    except Enrollment.DoesNotExist:
        return Response({'error': 'Student not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def faculty_student_performance(request, course_id, student_id):
    """Get detailed performance data for a student in faculty's course"""
    try:
        course = Course.objects.get(id=course_id, instructor=request.user)
        enrollment = Enrollment.objects.filter(
            course=course,
            student_id=student_id,
            is_active=True
        ).first()
        
        if not enrollment:
            return Response({'error': 'Student not enrolled in this course'}, status=status.HTTP_404_NOT_FOUND)
        
        # Get quiz attempts for this course
        quiz_attempts = QuizAttempt.objects.filter(
            student_id=student_id,
            quiz__course=course,
            completed_at__isnull=False
        ).order_by('-completed_at')
        
        performance_data = {
            'enrollment': EnrollmentSerializer(enrollment).data,
            'quiz_attempts': QuizAttemptSerializer(quiz_attempts, many=True).data,
            'total_quizzes': course.quizzes.count(),
            'completed_quizzes': quiz_attempts.count(),
            'average_score': quiz_attempts.aggregate(
                avg_score=Avg('percentage')
            )['avg_score'] or 0,
        }
        
        return Response(performance_data)
        
    except Course.DoesNotExist:
        return Response({'error': 'Course not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def debug_auth(request):
    """Debug endpoint to check authentication status"""
    return Response({
        'authenticated': request.user.is_authenticated,
        'user_id': request.user.id if request.user.is_authenticated else None,
        'username': request.user.username if request.user.is_authenticated else None,
        'user_type': getattr(request.user, 'user_type', None),
        'is_active': request.user.is_active if request.user.is_authenticated else None,
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def test_form_data(request):
    """Test endpoint for form data without authentication"""
    from .serializers import CategorySerializer
    try:
        print("test_form_data: Starting to fetch categories...")
        categories = Category.objects.all()
        print(f"test_form_data: Found {categories.count()} categories")
        for cat in categories:
            print(f"test_form_data: Category - ID: {cat.id}, Name: {cat.name}")
        
        serializer = CategorySerializer(categories, many=True)
        print(f"test_form_data: Serialized data: {serializer.data}")
        
        return Response({
            'status': 'ok',
            'categories': serializer.data,
            'timestamp': str(timezone.now()),
            'message': 'Form data loaded successfully',
            'count': categories.count()
        })
    except Exception as e:
        print(f"test_form_data: Error occurred: {str(e)}")
        return Response({
            'status': 'error',
            'error': str(e),
            'timestamp': str(timezone.now())
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def debug_categories(request):
    """Debug endpoint to check categories"""
    try:
        from .models import Category
        from .serializers import CategorySerializer
        
        print("debug_categories: Starting debug...")
        
        # Check if Category model exists
        print(f"debug_categories: Category model: {Category}")
        
        # Check database connection
        try:
            count = Category.objects.count()
            print(f"debug_categories: Database connection OK, Category count: {count}")
        except Exception as db_error:
            print(f"debug_categories: Database error: {str(db_error)}")
            return Response({
                'error': 'Database connection failed',
                'detail': str(db_error)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Get all categories
        categories = Category.objects.all()
        print(f"debug_categories: Raw categories: {list(categories.values())}")
        
        # Serialize
        serializer = CategorySerializer(categories, many=True)
        print(f"debug_categories: Serialized data: {serializer.data}")
        
        return Response({
            'status': 'ok',
            'database_ok': True,
            'category_count': count,
            'categories': serializer.data,
            'raw_categories': list(categories.values()),
            'timestamp': str(timezone.now())
        })
        
    except Exception as e:
        print(f"debug_categories: Unexpected error: {str(e)}")
        return Response({
            'status': 'error',
            'error': str(e),
            'timestamp': str(timezone.now())
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
