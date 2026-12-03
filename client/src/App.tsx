import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from '@/components/layout/SiteLayout';
import { ServiceWorkerUpdater } from '@/pwa/ServiceWorkerUpdater';
import { HomePage } from '@/pages/HomePage';
import { AboutPage } from '@/pages/AboutPage';
import { VisionPage } from '@/pages/VisionPage';
import { BeliefsPage } from '@/pages/BeliefsPage';
import { CommunitiesPage } from '@/pages/CommunitiesPage';
import { NetworkPage } from '@/pages/NetworkPage';
import { ResourcesPage } from '@/pages/ResourcesPage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsPage } from '@/pages/TermsPage';
import { CommunityGuidelinesPage } from '@/pages/CommunityGuidelinesPage';
import { CookiePolicyPage } from '@/pages/CookiePolicyPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { SignInPage } from '@/pages/SignInPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { MemberHomePage } from '@/pages/MemberHomePage';
import { MemberProfilePage } from '@/pages/MemberProfilePage';
import { ProfileOnboarding } from '@/features/profiles/ProfileOnboarding';
import { AuthProvider } from '@/features/auth/AuthProvider';
import { RequireAuth } from '@/features/auth/RequireAuth';

/**
 * Route table for the public website and member area. All pages share the site layout,
 * which provides the navigation, footer and update banner.
 */
export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="vision-and-mission" element={<VisionPage />} />
          <Route path="beliefs" element={<BeliefsPage />} />
          <Route path="communities" element={<CommunitiesPage />} />
          <Route path="network" element={<NetworkPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsPage />} />
          <Route path="community-guidelines" element={<CommunityGuidelinesPage />} />
          <Route path="cookie-policy" element={<CookiePolicyPage />} />
          <Route path="sign-in" element={<SignInPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="verify-email" element={<VerifyEmailPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route
            path="member"
            element={
              <RequireAuth>
                <MemberHomePage />
              </RequireAuth>
            }
          />
          <Route
            path="member/profile"
            element={
              <RequireAuth>
                <MemberProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="member/onboarding"
            element={
              <RequireAuth>
                <ProfileOnboarding />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ServiceWorkerUpdater />
    </AuthProvider>
  );
}
