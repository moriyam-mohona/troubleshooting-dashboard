import type { Metadata } from 'next';
import VerifyCodeForm from '@/components/auth/VerifyCodeForm';

export const metadata: Metadata = {
  title: 'Verify Code',
  description: 'Enter the verification code sent to your email.',
};

export default function VerifyCodePage() {
  return <VerifyCodeForm />;
}
