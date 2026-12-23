
from django.urls import path

from .views import (
    FamilyMemberListCreateView,
    CurrentUserView,
)

urlpatterns = [
    path("me/", CurrentUserView.as_view(), name="current-user"),
    path("", FamilyMemberListCreateView.as_view(), name="family-member-list-create"),
]
