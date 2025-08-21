from django.urls import path
from .views import (
    CategoryListView, CourseListView, CourseDetailView,
    enroll_course, unenroll_course, MyEnrollmentsView,
    CourseReviewListCreateView,
    FacultyCourseListView, FacultyCourseDetailView,
    faculty_course_students, faculty_add_student_to_course,
    faculty_remove_student_from_course, faculty_student_performance,
    debug_auth, test_form_data, debug_categories
)
from .views_content import (
    manage_modules, edit_module, create_lesson, edit_lesson, mark_lesson_completed, get_lesson_progress
)

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('', CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('<int:course_id>/enroll/', enroll_course, name='enroll-course'),
    path('<int:course_id>/unenroll/', unenroll_course, name='unenroll-course'),
    path('<int:course_id>/reviews/', CourseReviewListCreateView.as_view(), name='course-reviews'),
    path('my-enrollments/', MyEnrollmentsView.as_view(), name='my-enrollments'),
    
    path('faculty/', FacultyCourseListView.as_view(), name='faculty-course-list'),
    path('faculty/<int:pk>/', FacultyCourseDetailView.as_view(), name='faculty-course-detail'),
    path('faculty/<int:course_id>/students/', faculty_course_students, name='faculty-course-students'),
    path('faculty/<int:course_id>/students/add/', faculty_add_student_to_course, name='faculty-add-student'),
    path('faculty/<int:course_id>/students/<int:student_id>/remove/', faculty_remove_student_from_course, name='faculty-remove-student'),
    path('faculty/<int:course_id>/students/<int:student_id>/performance/', faculty_student_performance, name='faculty-student-performance'),
    
    # Content management endpoints
    path('faculty/<int:course_id>/modules/', manage_modules, name='manage-modules'),
    path('modules/<int:module_id>/edit/', edit_module, name='edit-module'),
    path('modules/<int:module_id>/lessons/', create_lesson, name='create-lesson'),
    path('lessons/<int:lesson_id>/edit/', edit_lesson, name='edit-lesson'),
    path('lessons/<int:lesson_id>/complete/', mark_lesson_completed, name='mark-lesson-completed'),
    path('<int:course_id>/progress/', get_lesson_progress, name='get-lesson-progress'),
    
    path('debug/auth/', debug_auth, name='debug-auth'),
    path('test/form-data/', test_form_data, name='test-form-data'),
    path('debug/categories/', debug_categories, name='debug-categories'),
]
