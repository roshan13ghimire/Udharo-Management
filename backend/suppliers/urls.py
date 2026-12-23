
from django.urls import path

from .views import (
    SupplierListCreateView,
    SupplierDetailView,
    SupplierBalanceView,
    SupplierTransactionListView,
    SupplierPurchaseCreateView,
    SupplierPaymentCreateView,
)

urlpatterns = [
    path("", SupplierListCreateView.as_view(), name="supplier-list-create"),

    path("transactions/", SupplierTransactionListView.as_view(), name="supplier-transaction-list"),

    path("purchase/", SupplierPurchaseCreateView.as_view(), name="supplier-purchase-create"),

    path("payment/", SupplierPaymentCreateView.as_view(), name="supplier-payment-create"),

    path("<int:pk>/", SupplierDetailView.as_view(), name="supplier-detail"),

    path("<int:pk>/balance/", SupplierBalanceView.as_view(), name="supplier-balance"),
]
