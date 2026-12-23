
from django.urls import path

from .views import (
    TransactionListView,
    CreditCreateView,
    RepaymentCreateView,
)
from .views import LedgerListView

urlpatterns = [
    path("", TransactionListView.as_view(), name="transaction-list"),
    path("credit/", CreditCreateView.as_view(), name="credit-create"),
    path("repayment/", RepaymentCreateView.as_view(), name="repayment-create"),
    path("ledger/", LedgerListView.as_view(), name="ledger-list"),
]
