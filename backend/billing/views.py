from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Invoice, Payment
from .serializers import InvoiceSerializer, PaymentSerializer
from audit.utils import log_action

class InvoiceViewSet(viewsets.ModelViewSet):
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'PATIENT':
            return Invoice.objects.filter(patient=user.patient_profile)
        return Invoice.objects.all()

    @action(detail=True, methods=['post'])
    def record_payment(self, request, pk=None):
        invoice = self.get_object()
        amount_paid = request.data.get('amount')
        method = request.data.get('method', 'CASH')
        import uuid
        
        payment = Payment.objects.create(
            invoice=invoice,
            amount_paid=amount_paid,
            payment_method=method,
            transaction_id=f"TXN-{uuid.uuid4().hex[:12].upper()}"
        )
        invoice.status = 'PAID'
        invoice.save()

        log_action(
            user=self.request.user,
            action='RECORD_BILLING_PAYMENT',
            module='BILLING',
            description=f"Recorded payment of {amount_paid} for invoice {invoice.invoice_number}",
            request=self.request
        )

        return Response(InvoiceSerializer(invoice).data)
