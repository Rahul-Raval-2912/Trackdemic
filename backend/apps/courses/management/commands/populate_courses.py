from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.courses.models import Category, Course

User = get_user_model()

class Command(BaseCommand):
    help = 'Populate database with sample courses'

    def handle(self, *args, **options):
        # Create categories
        categories_data = [
            {'name': 'Programming', 'description': 'Learn programming languages and frameworks'},
            {'name': 'Data Science', 'description': 'Data analysis and machine learning courses'},
            {'name': 'Web Development', 'description': 'Frontend and backend web development'},
            {'name': 'Mobile Development', 'description': 'iOS and Android app development'},
        ]

        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={'description': cat_data['description']}
            )
            if created:
                self.stdout.write(f'Created category: {category.name}')

        # Get or create an instructor
        instructor, created = User.objects.get_or_create(
            username='instructor1',
            defaults={
                'email': 'instructor@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'user_type': 'faculty'
            }
        )
        if created:
            instructor.set_password('password123')
            instructor.save()
            self.stdout.write('Created instructor user')

        # Create sample courses
        courses_data = [
            {
                'title': 'Python for Beginners',
                'description': 'Learn Python programming from scratch',
                'category': 'Programming',
                'difficulty': 'beginner',
                'duration_hours': 20,
                'price': 49.99
            },
            {
                'title': 'React.js Fundamentals',
                'description': 'Build modern web applications with React',
                'category': 'Web Development',
                'difficulty': 'intermediate',
                'duration_hours': 30,
                'price': 79.99
            },
            {
                'title': 'Data Analysis with Pandas',
                'description': 'Master data manipulation and analysis',
                'category': 'Data Science',
                'difficulty': 'intermediate',
                'duration_hours': 25,
                'price': 69.99
            },
            {
                'title': 'iOS App Development',
                'description': 'Create iOS apps with Swift',
                'category': 'Mobile Development',
                'difficulty': 'advanced',
                'duration_hours': 40,
                'price': 99.99
            }
        ]

        for course_data in courses_data:
            category = Category.objects.get(name=course_data['category'])
            course, created = Course.objects.get_or_create(
                title=course_data['title'],
                defaults={
                    'description': course_data['description'],
                    'category': category,
                    'instructor': instructor,
                    'difficulty': course_data['difficulty'],
                    'duration_hours': course_data['duration_hours'],
                    'price': course_data['price'],
                    'is_active': True
                }
            )
            if created:
                self.stdout.write(f'Created course: {course.title}')

        self.stdout.write(self.style.SUCCESS('Successfully populated courses!'))