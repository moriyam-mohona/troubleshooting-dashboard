import type { Metadata } from 'next';
import SetPasswordForm from '@/components/auth/SetPasswordForm';

export const metadata: Metadata = {
  title: 'Set Password',
  description: 'Set a new password for your account.',
};

export default function SetPasswordPage() {
  return <SetPasswordForm />;
}
