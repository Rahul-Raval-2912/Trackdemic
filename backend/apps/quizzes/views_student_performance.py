from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Avg, Count, Q
from apps.users.models import User
from apps.courses.models import Course, Enrollment
from .models import QuizAttempt, Quiz


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def student_overall_performance(request, student_id):
    """Get overall performance for a student across all faculty courses"""
    try:
        student = User.objects.get(id=student_id, user_type='student')
        
        # Get faculty's courses
        faculty_courses = Course.objects.filter(instructor=request.user)
        
        # Get student's enrollments in faculty courses
        enrollments = Enrollment.objects.filter(
            student=student,
            course__in=faculty_courses
        ).select_related('course')
        
        # Get quiz attempts for faculty's quizzes
        faculty_quizzes = Quiz.objects.filter(
            Q(created_by=request.user) | Q(course__instructor=request.user)
        )
        
        quiz_attempts = QuizAttempt.objects.filter(
            student=student,
            quiz__in=faculty_quizzes,
            completed_at__isnull=False
        ).select_related('quiz')
        
        # Calculate statistics
        total_attempts = quiz_attempts.count()
        avg_score = quiz_attempts.aggregate(avg=Avg('percentage'))['avg'] or 0
        
        # Course progress
        course_data = []
        total_progress = 0
        for enrollment in enrollments:
            course_progress = enrollment.progress_percentage or 0
            total_progress += course_progress
            course_data.append({
                'course_id': enrollment.course.id,
                'course_title': enrollment.course.title,
                'progress': course_progress,
                'enrolled_at': enrollment.enrolled_at
            })
        
        overall_progress = total_progress / len(course_data) if course_data else 0
        
        # Recent quiz attempts
        recent_attempts = quiz_attempts.order_by('-completed_at')[:10]
        attempts_data = []
        for attempt in recent_attempts:
            attempts_data.append({
                'quiz_title': attempt.quiz.title,
                'course_title': attempt.quiz.course.title if attempt.quiz.course else 'General',
                'percentage': attempt.percentage,
                'completed_at': attempt.completed_at,
                'is_passed': attempt.is_passed
            })
        
        return Response({
            'student': {
                'id': student.id,
                'first_name': student.first_name,
                'last_name': student.last_name,
                'username': student.username,
                'email': student.email
            },
            'statistics': {
                'total_quiz_attempts': total_attempts,
                'average_score': round(avg_score, 1),
                'courses_enrolled': len(course_data),
                'overall_progress': round(overall_progress, 1)
            },
            'courses': course_data,
            'recent_attempts': attempts_data
        })
        
    except User.DoesNotExist:
        return Response(
            {'error': 'Student not found'}, 
            status=status.HTTP_404_NOT_FOUND
        )