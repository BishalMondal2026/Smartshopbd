
import Header from '@/components/Header';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Truck, Headphones, Star, Users, Award } from 'lucide-react';

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center py-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About SmartShopBd</h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
            SmartShopBd is Bangladesh's premier online shopping destination, committed to providing 
            our customers with the best products at unbeatable prices. Since our founding, we've 
            been dedicated to making online shopping convenient, secure, and enjoyable for everyone.
          </p>
        </section>

        {/* Our Story */}
        <section className="py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Our Story</h2>
              <p className="text-muted-foreground mb-4">
                Founded in 2020, SmartShopBd started with a simple vision: to revolutionize 
                online shopping in Bangladesh by offering high-quality products with exceptional 
                customer service. What began as a small startup has grown into one of the most 
                trusted e-commerce platforms in the country.
              </p>
              <p className="text-muted-foreground mb-4">
                We believe that shopping should be smart, convenient, and accessible to everyone. 
                That's why we've built a platform that combines cutting-edge technology with 
                personalized service to create the ultimate shopping experience.
              </p>
              <p className="text-muted-foreground">
                Today, we serve thousands of satisfied customers across Bangladesh, offering 
                everything from electronics and fashion to home goods and sports equipment.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">50K+</h3>
                  <p className="text-muted-foreground">Happy Customers</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Award className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">5000+</h3>
                  <p className="text-muted-foreground">Products</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Star className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">4.8/5</h3>
                  <p className="text-muted-foreground">Customer Rating</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Truck className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-2xl font-bold mb-2">24h</h3>
                  <p className="text-muted-foreground">Fast Delivery</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Our Values */}
        <section className="py-16 bg-muted/30 rounded-lg">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Values</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These core values guide everything we do at SmartShopBd
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Trust & Security</h3>
              <p className="text-muted-foreground">
                We prioritize the security of your personal information and ensure 
                safe, encrypted transactions for all purchases.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Star className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Quality Excellence</h3>
              <p className="text-muted-foreground">
                Every product in our catalog is carefully selected and tested to 
                meet our high standards of quality and durability.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Headphones className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Customer First</h3>
              <p className="text-muted-foreground">
                Our dedicated customer service team is available 24/7 to help you 
                with any questions or concerns you may have.
              </p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <Card>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
                <p className="text-muted-foreground">
                  To make quality products accessible to everyone in Bangladesh through 
                  innovative technology, exceptional service, and competitive pricing. 
                  We strive to create a seamless shopping experience that saves our 
                  customers time and money while exceeding their expectations.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                <p className="text-muted-foreground">
                  To become the most trusted and preferred e-commerce platform in 
                  Bangladesh, known for our reliability, innovation, and commitment 
                  to customer satisfaction. We envision a future where online shopping 
                  is the norm, not the exception.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="bg-muted py-8 px-4 mt-16">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground">
            © 2024 SmartShopBd. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default About;
