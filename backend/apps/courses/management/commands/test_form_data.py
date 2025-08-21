from django.core.management.base import BaseCommand
from apps.courses.models import Category

class Command(BaseCommand):
    help = 'Test form data availability'

    def handle(self, *args, **options):
        print("=== Testing Form Data ===")
        
        categories = Category.objects.all()
        print(f"Categories available: {categories.count()}")
        for cat in categories:
            print(f"- {cat.id}: {cat.name}")
        
        print("\n=== API Response Test ===")
        from django.test import Client
        from django.contrib.auth import get_user_model
        from rest_framework_simplejwt.tokens import RefreshToken
        
        User = get_user_model()
        client = Client()
        
        faculty_user = User.objects.filter(user_type='faculty').first()
        if faculty_user:
            refresh = RefreshToken.for_user(faculty_user)
            access_token = str(refresh.access_token)
            
            # Test categories endpoint
            response = client.get(
                '/api/courses/categories/',
                HTTP_AUTHORIZATION=f'Bearer {access_token}'
            )
            print(f"Categories API Status: {response.status_code}")
            if response.status_code == 200:
                print(f"Categories data: {response.json()}")
        else:
            print("No faculty user found!")