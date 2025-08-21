from django.contrib import admin
from .models import (
    Category, Course, CourseModule, Lesson, 
    Enrollment, LessonProgress, CourseReview
)

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('name',)

@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('title', 'instructor', 'category', 'difficulty', 'price', 'is_active', 'created_at')
    list_filter = ('category', 'difficulty', 'is_active', 'created_at')
    search_fields = ('title', 'description', 'instructor__username')
    ordering = ('-created_at',)
    readonly_fields = ('enrolled_count', 'average_rating')

@admin.register(CourseModule)
class CourseModuleAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'order', 'created_at')
    list_filter = ('course', 'created_at')
    search_fields = ('title', 'course__title')
    ordering = ('course', 'order')

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'module', 'lesson_type', 'duration_minutes', 'is_free', 'order')
    list_filter = ('lesson_type', 'is_free', 'module__course')
    search_fields = ('title', 'module__title', 'module__course__title')
    ordering = ('module', 'order')

@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ('student', 'course', 'enrolled_at', 'progress_percentage', 'is_active')
    list_filter = ('is_active', 'enrolled_at', 'course__category')
    search_fields = ('student__username', 'course__title')
    ordering = ('-enrolled_at',)

@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ('enrollment', 'lesson', 'is_completed', 'completed_at', 'time_spent_minutes')
    list_filter = ('is_completed', 'completed_at', 'lesson__lesson_type')
    search_fields = ('enrollment__student__username', 'lesson__title')
    ordering = ('-completed_at',)

@admin.register(CourseReview)
class CourseReviewAdmin(admin.ModelAdmin):
    list_display = ('course', 'student', 'rating', 'created_at')
    list_filter = ('rating', 'created_at', 'course__category')
    search_fields = ('course__title', 'student__username', 'comment')
    ordering = ('-created_at',)
