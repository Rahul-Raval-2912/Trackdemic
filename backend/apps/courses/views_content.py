from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Course, CourseModule, Lesson, Enrollment, LessonProgress
from .serializers import CourseModuleSerializer, LessonSerializer

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def manage_modules(request, course_id):
    """Get modules or create a new module for a course (faculty only)"""
    course = get_object_or_404(Course, id=course_id, instructor=request.user)
    
    if request.method == 'GET':
        modules = CourseModule.objects.filter(course=course).prefetch_related('lessons').order_by('order')
        serializer = CourseModuleSerializer(modules, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        try:
            module = CourseModule.objects.create(
                course=course,
                title=request.data.get('title'),
                description=request.data.get('description', ''),
                order=request.data.get('order', 1)
            )
            serializer = CourseModuleSerializer(module)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def edit_module(request, module_id):
    """Edit or delete a module"""
    module = get_object_or_404(CourseModule, id=module_id, course__instructor=request.user)
    
    if request.method == 'PUT':
        try:
            module.title = request.data.get('title', module.title)
            module.description = request.data.get('description', module.description)
            module.order = request.data.get('order', module.order)
            module.save()
            serializer = CourseModuleSerializer(module)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        module.delete()
        return Response({'message': 'Module deleted successfully'})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_lesson(request, module_id):
    """Create a new lesson for a module (faculty only)"""
    try:
        module = get_object_or_404(CourseModule, id=module_id, course__instructor=request.user)
        
        lesson = Lesson.objects.create(
            module=module,
            title=request.data.get('title'),
            content=request.data.get('content', ''),
            lesson_type=request.data.get('lesson_type', 'text'),
            video_url=request.data.get('video_url', ''),
            duration_minutes=request.data.get('duration_minutes', 10),
            order=request.data.get('order', 1),
            is_free=request.data.get('is_free', False)
        )
        
        serializer = LessonSerializer(lesson)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def edit_lesson(request, lesson_id):
    """Edit or delete a lesson"""
    lesson = get_object_or_404(Lesson, id=lesson_id, module__course__instructor=request.user)
    
    if request.method == 'PUT':
        try:
            lesson.title = request.data.get('title', lesson.title)
            lesson.content = request.data.get('content', lesson.content)
            lesson.lesson_type = request.data.get('lesson_type', lesson.lesson_type)
            lesson.video_url = request.data.get('video_url', lesson.video_url)
            lesson.duration_minutes = request.data.get('duration_minutes', lesson.duration_minutes)
            lesson.order = request.data.get('order', lesson.order)
            lesson.is_free = request.data.get('is_free', lesson.is_free)
            lesson.save()
            serializer = LessonSerializer(lesson)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        lesson.delete()
        return Response({'message': 'Lesson deleted successfully'})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_lesson_completed(request, lesson_id):
    """Mark a lesson as completed by the student"""
    try:
        lesson = get_object_or_404(Lesson, id=lesson_id)
        
        # Check if student is enrolled in the course
        enrollment = get_object_or_404(
            Enrollment, 
            student=request.user, 
            course=lesson.module.course,
            is_active=True
        )
        
        # Create or update lesson progress
        lesson_progress, created = LessonProgress.objects.get_or_create(
            enrollment=enrollment,
            lesson=lesson,
            defaults={
                'is_completed': True,
                'completed_at': timezone.now(),
                'time_spent_minutes': request.data.get('time_spent', 0)
            }
        )
        
        if not created and not lesson_progress.is_completed:
            lesson_progress.is_completed = True
            lesson_progress.completed_at = timezone.now()
            lesson_progress.save()
        
        # Update overall course progress
        update_course_progress(enrollment)
        
        return Response({
            'message': 'Lesson marked as completed',
            'progress_percentage': enrollment.progress_percentage
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

def update_course_progress(enrollment):
    """Update the overall progress percentage for a course enrollment"""
    course = enrollment.course
    
    # Get all lessons in the course
    total_lessons = Lesson.objects.filter(module__course=course).count()
    
    if total_lessons == 0:
        enrollment.progress_percentage = 0
    else:
        # Get completed lessons for this enrollment
        completed_lessons = LessonProgress.objects.filter(
            enrollment=enrollment,
            is_completed=True
        ).count()
        
        # Calculate progress percentage
        progress_percentage = (completed_lessons / total_lessons) * 100
        enrollment.progress_percentage = round(progress_percentage, 2)
    
    enrollment.save()
    return enrollment.progress_percentage

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_lesson_progress(request, course_id):
    """Get lesson progress for a student in a specific course"""
    try:
        enrollment = get_object_or_404(
            Enrollment,
            student=request.user,
            course_id=course_id,
            is_active=True
        )
        
        lesson_progress = LessonProgress.objects.filter(
            enrollment=enrollment,
            is_completed=True
        ).values_list('lesson_id', flat=True)
        
        return Response({
            'completed_lessons': list(lesson_progress),
            'progress_percentage': enrollment.progress_percentage
        })
        
    except Enrollment.DoesNotExist:
        return Response({'error': 'Not enrolled in this course'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)