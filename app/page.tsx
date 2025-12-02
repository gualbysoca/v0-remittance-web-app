"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Step1Remesa from "@/components/step1-remesa"
import Step2Envio from "@/components/step2-envio"
import Step3Pago from "@/components/step3-pago"
import Step4Confirmacion from "@/components/step4-confirmacion"
import ProgressIndicator from "@/components/progress-indicator"

export type Country = "España" | "Estados Unidos" | "Argentina" | "Brasil" | "Chile" | "Perú"
export type DeliveryMethod = "wallet" | "cash"

export interface RemittanceData {
  country: Country
  deliveryMethod: DeliveryMethod
  localAmount: number
  usdtAmount: number
  exchangeRate: number
  commission: number
  amountToReceive: number
  senderName: string
  senderDocumentType: string
  senderDocument: string
  senderPhone: string
  senderEmail: string
  senderCountryCode: string
  recipientName: string
  recipientDocumentType: string
  recipientDocument: string
  recipientPhone: string
  recipientEmail: string
  recipientCountryCode: string
  walletAddress?: string
  qrImage?: string
}

export default function RemittancePage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [data, setData] = useState<RemittanceData>({
    country: "Estados Unidos",
    deliveryMethod: "cash",
    localAmount: 0,
    usdtAmount: 0,
    exchangeRate: 1,
    commission: 0,
    amountToReceive: 0,
    senderName: "",
    senderDocumentType: "Carnet de identidad",
    senderDocument: "",
    senderPhone: "",
    senderEmail: "",
    senderCountryCode: "+1",
    recipientName: "",
    recipientDocumentType: "Carnet de identidad",
    recipientDocument: "",
    recipientPhone: "",
    recipientEmail: "",
    recipientCountryCode: "+591",
    walletAddress: "",
    qrImage: "",
  })

  const handleNext = (stepData: Partial<RemittanceData>) => {
    setData({ ...data, ...stepData })
    setDirection(1)
    setCurrentStep(currentStep + 1)
  }

  const handleBack = () => {
    setDirection(-1)
    setCurrentStep(currentStep - 1)
  }

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-background">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2 text-balance">
            Con Quan envía dinero a tus seres queridos en Bolivia
          </h1>
        </div>

        {/* Progress Indicator */}
        <ProgressIndicator currentStep={currentStep} totalSteps={4} />

        {/* Step Content */}
        <div className="relative overflow-hidden">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentStep}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
            >
              {currentStep === 1 && <Step1Remesa data={data} onNext={handleNext} />}
              {currentStep === 2 && <Step2Envio data={data} onNext={handleNext} onBack={handleBack} />}
              {currentStep === 3 && <Step3Pago data={data} onNext={handleNext} onBack={handleBack} />}
              {currentStep === 4 && <Step4Confirmacion data={data} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
