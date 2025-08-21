from django.core.management.base import BaseCommand
from apps.courses.models import Category


class Command(BaseCommand):
    help = 'Populate sample categories for courses'

    def handle(self, *args, **options):
        categories_data = [
            {'name': 'Programming', 'description': 'Computer programming and software development'},
            {'name': 'Mathematics', 'description': 'Mathematical concepts and problem solving'},
            {'name': 'Science', 'description': 'Scientific principles and experiments'},
            {'name': 'Literature', 'description': 'Reading, writing, and literary analysis'},
            {'name': 'History', 'description': 'Historical events and analysis'},
            {'name': 'Art', 'description': 'Creative arts and design'},
            {'name': 'Music', 'description': 'Musical theory and performance'},
            {'name': 'Business', 'description': 'Business management and entrepreneurship'},
            {'name': 'Technology', 'description': 'Modern technology and innovation'},
            {'name': 'Health', 'description': 'Health and wellness topics'},
        ]

        created_count = 0
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={'description': cat_data['description']}
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created category: {category.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Category already exists: {category.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'Successfully processed {len(categories_data)} categories. Created: {created_count}')
        )
