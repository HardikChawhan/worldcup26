import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="font-bebas text-9xl text-gold mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-6">Match Not Found</h2>
      <p className="text-text-secondary max-w-md mb-8">
        It looks like this page has been shown a red card and sent off the pitch. Let's get you back in the game.
      </p>
      <Button size="lg" onClick={() => navigate('/')}>
        Return to Home
      </Button>
    </div>
  );
};
