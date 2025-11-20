'use client';

import { useEffect, useState } from 'react';
import { Amplify } from 'aws-amplify';
import { Authenticator } from '@aws-amplify/ui-react';
import '@aws-amplify/ui-react/styles.css';
import awsConfig from '@/aws-config';
import ShoppingListApp from '@/components/ShoppingListApp';

// Configure Amplify
Amplify.configure(awsConfig, { ssr: true });

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Authenticator>
      {({ signOut, user }) => (
        <ShoppingListApp user={user} signOut={signOut} />
      )}
    </Authenticator>
  );
}
