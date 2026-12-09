import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { useTheme } from '@/components/ThemeProvider';
import { Heart } from 'lucide-react';

export default function OrderSuccess() {
  const [searchParams] = useSearchParams();
  const orderCode = searchParams.get('order');
  const { theme } = useTheme();

  return (
    <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'bg-background' : 'bg-background'}`}>
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="flex flex-col items-center p-8">
            <svg className="w-20 h-20 text-green-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle cx="12" cy="12" r="10" strokeWidth="2" stroke="currentColor" fill="none" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12l3 3 5-5" />
            </svg>
            <h1 className="text-2xl font-bold text-green-600 mb-2 text-center">Order Placed Successfully!</h1>
            <p className="text-muted-foreground mb-4 text-center">Thank you for your purchase. Your order has been received and is being processed.</p>
            {orderCode && (
              <div className="mb-6 text-center">
                <span className="text-base">Order Code: </span>
                <span className="text-blue-600 font-semibold text-base">
                  <a href="#" className="hover:underline">#{orderCode}</a>
                </span>
              </div>
            )}
            <div className="flex gap-4 justify-center">
              <Link to="/products">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded transition">Continue Shopping</button>
              </Link>
              <Link to="/">
                <button className="bg-white border border-blue-600 text-blue-600 font-medium px-6 py-2 rounded transition hover:bg-blue-50">Back to Home</button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
      <footer className="bg-muted py-8 px-4 mt-8">
        <div className="container mx-auto text-center space-y-4">
          <p className="text-muted-foreground">
            © 2024 SmartShopBd. All rights reserved.
          </p>
          <div className="flex items-center justify-center space-x-1 text-sm text-muted-foreground">
            <span>Developed with</span>
            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
            <span>by</span>
            <a 
              href="https://bishalmondal.online" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline font-medium"
            >
              Bishal Mondal
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
} 