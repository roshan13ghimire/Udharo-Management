
from django.contrib.auth import get_user_model

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated, BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import FamilyMemberCreateSerializer

User = get_user_model()


class IsSuperUser(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_superuser
        )


class FamilyMemberListCreateView(generics.ListCreateAPIView):
    serializer_class = FamilyMemberCreateSerializer

    def get_queryset(self):
        return User.objects.filter(
            is_superuser=False
        ).order_by("first_name", "username")

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsSuperUser()]

        return [IsAuthenticated()]


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "first_name": request.user.first_name,
            "last_name": request.user.last_name,
            "is_superuser": request.user.is_superuser,
        })
