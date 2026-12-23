
from django.urls import path

from .views import (
    CustomerListCreateView,
    CustomerDetailView,
    CustomerBalanceView,
)

urlpatterns = [
    path("", CustomerListCreateView.as_view(), name="customer-list-create"),
    path("<int:pk>/", CustomerDetailView.as_view(), name="customer-detail"),
    path("<int:pk>/balance/", CustomerBalanceView.as_view(), name="customer-balance"),
]
