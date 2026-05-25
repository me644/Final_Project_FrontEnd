import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import React, { useState } from "react"; // ضفنا useState هنا عشان الـ Loading والـ Pending
import { loginUser } from "@/lib/authAndBusinessService"; // استدعاء دالتنا الجديدة
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "@/hooks/use-translation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Leaf, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const schema = z.object({
  email: z.string().email({ message: "البريد الإلكتروني غير صحيح" }),
  password: z.string().min(1, { message: "كلمة المرور مطلوبة" }),
});

type FormValues = z.infer<typeof schema>;

export default function Login() {
  const { language } = useTranslation();
  const { setToken } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // عملنا State للـ Loading بدل الـ Mutation القديمة
  const [isPending, setIsPending] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  // تعديل الـ onSubmit ليتصل بالـ .NET API مباشرة
  const onSubmit = async (values: FormValues) => {
    setIsPending(true);
    try {
      // الاتصال بالـ .NET API وحفظ التوكن
      const data = await loginUser(values);
      
      // إعلام الـ Auth Context بالتوكن الجديد عشان يفتح باقي الصفحات المحمية
      if (data && data.token) {
        setToken(data.token);
      }
      
      // التوجيه للـ Dashboard
      setLocation("/dashboard");
      
    } catch (error: any) {
      console.error("Login Error:", error);
      toast({
        title: language === "ar" ? "فشل تسجيل الدخول" : "Login failed",
        description: language === "ar" ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : "Invalid email or password",
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Leaf className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">{language === "ar" ? "مرحباً بعودتك" : "Welcome Back"}</h1>
          <p className="text-muted-foreground mt-1">{language === "ar" ? "سجل الدخول للمتابعة" : "Sign in to your account"}</p>
        </div>

        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-xl">{language === "ar" ? "تسجيل الدخول" : "Sign In"}</CardTitle>
            <CardDescription>
              {language === "ar" ? "أدخل بياناتك للدخول" : "Enter your credentials to continue"}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "البريد الإلكتروني" : "Email"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-email" type="email" placeholder="farmer@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{language === "ar" ? "كلمة المرور" : "Password"}</FormLabel>
                    <FormControl>
                      <Input data-testid="input-password" type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button data-testid="button-submit" type="submit" className="w-full" disabled={isPending}>
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {language === "ar" ? "تسجيل الدخول" : "Sign In"}
                </Button>
              </form>
            </Form>
            <p className="text-center text-sm text-muted-foreground mt-4">
              {language === "ar" ? "ليس لديك حساب؟ " : "Don't have an account? "}
              <Link href="/register" className="text-primary hover:underline font-medium">
                {language === "ar" ? "سجل الآن" : "Register"}
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}