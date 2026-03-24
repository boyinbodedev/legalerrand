import { Injectable } from '@nestjs/common';

@Injectable()
export class PaystackService {
  private readonly SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_mock';

  async initializeTransaction(email: string, amount: number, reference: string) {
    // In production, use axios to POST https://api.paystack.co/transaction/initialize
    console.log(`[Paystack] Initializing transaction for ${email}: ${amount} NGN (Ref: ${reference})`);
    
    return {
      status: true,
      message: "Authorization URL created",
      data: {
        authorization_url: `https://checkout.paystack.com/${reference}`,
        access_code: `CODE_${reference}`,
        reference: reference
      }
    };
  }

  async verifyTransaction(reference: string) {
    // In production, use axios to GET https://api.paystack.co/transaction/verify/${reference}
    console.log(`[Paystack] Verifying transaction: ${reference}`);
    
    // For MVP/Demo, any reference starting with 'FAIL' will fail, otherwise success
    const isSuccess = !reference.startsWith('FAIL');

    if (!isSuccess) {
      return {
        status: false,
        message: "Transaction failed or not found",
        data: { status: "failed" }
      };
    }

    return {
      status: true,
      message: "Verification successful",
      data: {
        status: "success",
        reference: reference,
        amount: 500000, 
        gateway_response: "Successful",
        paid_at: new Date().toISOString(),
        customer: { email: "customer@example.com" }
      }
    };
  }
}
