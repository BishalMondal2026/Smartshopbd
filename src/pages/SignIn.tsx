import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Header from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { apiService } from '@/services/api';
import { Eye, EyeOff, AlertTriangle, Shield } from 'lucide-react';
import { toast } from 'sonner';

const SignIn = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockInfo, setBlockInfo] = useState<any>(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setRemainingAttempts(null);
    setIsBlocked(false);
    setBlockInfo(null);
    
    try {
      // Use the AuthContext login method
      const success = await login(username, password);
      if (success) {
        toast.success('Signed in successfully!');
        navigate('/admin');
      } else {
        toast.error('Invalid username or password');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle different types of errors
      if (error.message && error.message.includes('Access temporarily blocked')) {
        setIsBlocked(true);
        try {
          const errorData = JSON.parse(error.message.replace('HTTP error! status: 429 - ', ''));
          setBlockInfo(errorData);
          toast.error(`Access blocked: ${errorData.reason}`);
        } catch {
          toast.error('Access temporarily blocked due to too many failed attempts');
        }
      } else if (error.message && error.message.includes('Invalid credentials')) {
        try {
          const errorData = JSON.parse(error.message.replace('HTTP error! status: 401 - ', ''));
          if (errorData.remaining_attempts !== undefined) {
            setRemainingAttempts(errorData.remaining_attempts);
            if (errorData.remaining_attempts <= 2) {
              toast.error(`Invalid credentials. ${errorData.remaining_attempts} attempts remaining before IP block.`);
            } else {
              toast.error('Invalid username or password');
            }
          } else {
            toast.error('Invalid username or password');
          }
        } catch {
          toast.error('Invalid username or password');
        }
      } else {
        toast.error('An error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl text-center">Admin Sign In</CardTitle>
            </CardHeader>
            <CardContent>
              {isBlocked && blockInfo && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700">
                    <Shield className="h-4 w-4" />
                    <span className="font-medium">Access Blocked</span>
                  </div>
                  <p className="text-sm text-red-600 mt-1">{blockInfo.reason}</p>
                  <p className="text-xs text-red-500 mt-1">
                    Block expires in {blockInfo.hours_remaining}h {blockInfo.minutes_remaining}m
                  </p>
                </div>
              )}

              {remainingAttempts !== null && remainingAttempts <= 2 && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-700">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="font-medium">Security Warning</span>
                  </div>
                  <p className="text-sm text-yellow-600 mt-1">
                    {remainingAttempts} login attempts remaining before IP block
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your username"
                    disabled={isBlocked}
                  />
                </div>
                
                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      disabled={isBlocked}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                      disabled={isBlocked}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isLoading || isBlocked}>
                  {isLoading ? 'Signing In...' : isBlocked ? 'Access Blocked' : 'Sign In'}
                </Button>
              </form>

              <div className="mt-4 text-center">
                <p className="text-xs text-muted-foreground">
                  Security: IP will be blocked for 12 hours after 5 failed attempts
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
