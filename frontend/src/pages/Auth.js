import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requestOTP, verifyOTP, setAuthToken } from "@/lib/api";
import { toast } from "sonner";

export default function Auth() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("email"); // "email" or "otp"
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!email) {
      toast.error("Пожалуйста, введите email");
      return;
    }

    setLoading(true);
    try {
      await requestOTP(email);
      toast.success("Код отправлен на email");
      setStep("otp");
    } catch (error) {
      toast.error("Ошибка отправки кода");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp) {
      toast.error("Пожалуйста, введите код");
      return;
    }

    setLoading(true);
    try {
      const response = await verifyOTP(email, otp);
      const token = response.data.access_token;
      setAuthToken(token);
      login(token);
      toast.success("Успешный вход");
      navigate("/dashboard");
    } catch (error) {
      toast.error("Неверный код");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F7] flex items-center justify-center px-6">
      <Card className="w-full max-w-md border-[#E5E5E0] shadow-lg">
        <CardHeader className="space-y-2">
          <CardTitle className="font-['Playfair_Display'] text-3xl font-bold text-[#1A1A1A]">
            GreenMind
          </CardTitle>
          <CardDescription className="text-[#5A5A5A]">
            {step === "email"
              ? "Войдите или зарегистрируйтесь с помощью email"
              : "Введите код подтверждения из email"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === "email" ? (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#F9F9F7] border-[#E5E5E0] focus:ring-[#2F4F4F]"
                  data-testid="email-input"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#2F4F4F] hover:bg-[#1a2e2e] text-white rounded-full py-6 font-medium transition-all duration-300"
                data-testid="request-otp-btn"
              >
                {loading ? "Отправка..." : "Получить код"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Код подтверждения</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="bg-[#F9F9F7] border-[#E5E5E0] focus:ring-[#2F4F4F]"
                  data-testid="otp-input"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-[#DFFF00] hover:bg-[#cce600] text-[#2F4F4F] rounded-full py-6 font-bold shadow-[0_0_20px_rgba(223,255,0,0.4)] transition-all duration-300"
                data-testid="verify-otp-btn"
              >
                {loading ? "Проверка..." : "Войти"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("email")}
                className="w-full text-[#5A5A5A]"
              >
                Назад
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
