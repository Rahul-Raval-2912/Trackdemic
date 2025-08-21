from django.core.management.base import BaseCommand
from apps.courses.models import Course, CourseModule, Lesson

class Command(BaseCommand):
    help = 'Populate courses with sample modules and lessons'

    def handle(self, *args, **options):
        # Get all courses
        courses = Course.objects.all()
        
        for course in courses:
            # Skip if course already has modules
            if course.modules.exists():
                continue
                
            # Create sample modules for each course
            modules_data = [
                {
                    'title': 'Introduction and Fundamentals',
                    'description': f'Learn the basics of {course.category.name if course.category else "the subject"}',
                    'order': 1,
                    'lessons': [
                        {
                            'title': 'Welcome to the Course',
                            'content': f'Welcome to {course.title}! In this lesson, we will introduce you to the course structure and learning objectives.',
                            'lesson_type': 'video',
                            'duration_minutes': 10,
                            'order': 1,
                            'is_free': True
                        },
                        {
                            'title': 'Course Overview',
                            'content': f'Get an overview of what you will learn in {course.title} and how it will benefit your learning journey.',
                            'lesson_type': 'text',
                            'duration_minutes': 15,
                            'order': 2,
                            'is_free': True
                        },
                        {
                            'title': 'Basic Concepts',
                            'content': f'Understanding the fundamental concepts of {course.category.name if course.category else "the subject"}.',
                            'lesson_type': 'video',
                            'duration_minutes': 25,
                            'order': 3,
                            'is_free': False
                        }
                    ]
                },
                {
                    'title': 'Core Concepts',
                    'description': 'Dive deeper into the main topics and build your understanding',
                    'order': 2,
                    'lessons': [
                        {
                            'title': 'Key Principles',
                            'content': 'Learn the key principles that form the foundation of this subject.',
                            'lesson_type': 'video',
                            'duration_minutes': 30,
                            'order': 1,
                            'is_free': False
                        },
                        {
                            'title': 'Practical Examples',
                            'content': 'See how these concepts apply in real-world scenarios through practical examples.',
                            'lesson_type': 'text',
                            'duration_minutes': 20,
                            'order': 2,
                            'is_free': False
                        },
                        {
                            'title': 'Knowledge Check',
                            'content': 'Test your understanding with this quick quiz.',
                            'lesson_type': 'quiz',
                            'duration_minutes': 15,
                            'order': 3,
                            'is_free': False
                        }
                    ]
                },
                {
                    'title': 'Advanced Topics',
                    'description': 'Explore advanced concepts and specialized applications',
                    'order': 3,
                    'lessons': [
                        {
                            'title': 'Advanced Techniques',
                            'content': 'Learn advanced techniques and best practices in this field.',
                            'lesson_type': 'video',
                            'duration_minutes': 35,
                            'order': 1,
                            'is_free': False
                        },
                        {
                            'title': 'Case Studies',
                            'content': 'Analyze real-world case studies to understand practical applications.',
                            'lesson_type': 'text',
                            'duration_minutes': 25,
                            'order': 2,
                            'is_free': False
                        },
                        {
                            'title': 'Final Project',
                            'content': 'Apply everything you have learned in this comprehensive final project.',
                            'lesson_type': 'assignment',
                            'duration_minutes': 60,
                            'order': 3,
                            'is_free': False
                        }
                    ]
                }
            ]
            
            # Create modules and lessons
            for module_data in modules_data:
                lessons_data = module_data.pop('lessons')
                module = CourseModule.objects.create(
                    course=course,
                    **module_data
                )
                
                for lesson_data in lessons_data:
                    Lesson.objects.create(
                        module=module,
                        **lesson_data
                    )
            
            self.stdout.write(
                self.style.SUCCESS(f'Successfully populated content for course: {course.title}')
            )
        
        self.stdout.write(
            self.style.SUCCESS('Successfully populated all courses with sample content!')
        )