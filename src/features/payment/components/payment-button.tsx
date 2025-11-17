"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { authClient } from "@/lib/auth-client"

export default function PaymentButton() {
  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center">
      <Button 
        size="lg" 
        className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold shadow-lg shadow-purple-500/30 transition-all hover:shadow-purple-500/50 hover:scale-105"
        onClick={() => authClient.checkout({ slug: "hf"})}
      >
        Get Started with your free trial!
        <ArrowRight className="w-5 h-5 ml-2" />
      </Button>
    </div>
  )
}