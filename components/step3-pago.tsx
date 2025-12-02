"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { RemittanceData } from "@/app/page"

interface Step3PagoProps {
  data: RemittanceData
  onNext: (data: Partial<RemittanceData>) => void
  onBack: () => void
}

const EXCHANGE_RATES: Record<string, { currency: string; symbol: string; rate: number }> = {
  España: { currency: "EUR", symbol: "€", rate: 0.86 },
  "Estados Unidos": { currency: "USD", symbol: "$", rate: 1 },
  Argentina: { currency: "ARS", symbol: "$", rate: 1530 },
  Brasil: { currency: "BRL", symbol: "R$", rate: 5.4 },
  Chile: { currency: "CLP", symbol: "$", rate: 1000 },
  Perú: { currency: "PEN", symbol: "S/", rate: 3.39 },
}

const USDT_TO_BOB = 6.96

export default function Step3Pago({ data, onNext, onBack }: Step3PagoProps) {
  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [cardAddress, setCardAddress] = useState("") // Added state for home address
  const [expiryDate, setExpiryDate] = useState("")
  const [cvv, setCvv] = useState("")

  const currencyInfo = EXCHANGE_RATES[data.country]
  const amountInBOB = data.amountToReceive * USDT_TO_BOB

  const getExchangeRateDisplay = () => {
    if (data.deliveryMethod === "cash") {
      const bobRate = currencyInfo.rate * USDT_TO_BOB
      switch (data.country) {
        case "España":
          return `${bobRate.toFixed(2)} Euros = 1 BOB`
        case "Estados Unidos":
          return `${USDT_TO_BOB.toFixed(2)} USD = 1 BOB`
        case "Argentina":
          return `${bobRate.toFixed(0)} ARS = 1 BOB`
        case "Brasil":
          return `${bobRate.toFixed(2)} REALES = 1 BOB`
        case "Chile":
          return `${bobRate.toFixed(0)} CLP = 1 BOB`
        case "Perú":
          return `${bobRate.toFixed(2)} PEN = 1 BOB`
        default:
          return `${bobRate.toFixed(2)} ${currencyInfo.currency} = 1 BOB`
      }
    } else {
      switch (data.country) {
        case "España":
          return `${currencyInfo.rate.toFixed(2)} Euros = 1 USDT`
        case "Estados Unidos":
          return "1 USD = 1 USDT"
        case "Argentina":
          return `${currencyInfo.rate.toFixed(0)} ARS = 1 USDT`
        case "Brasil":
          return `${currencyInfo.rate.toFixed(2)} REALES = 1 USDT`
        case "Chile":
          return `${currencyInfo.rate.toFixed(0)} CLP = 1 USDT`
        case "Perú":
          return `${currencyInfo.rate.toFixed(2)} PEN = 1 USDT`
        default:
          return `${currencyInfo.rate} ${currencyInfo.currency} = 1 USDT`
      }
    }
  }

  const isFormValid = () => {
    return (
      cardNumber.length >= 16 &&
      cardName.trim() !== "" &&
      cardAddress.trim() !== "" && // Added validation for home address
      expiryDate.length === 5 &&
      cvv.length >= 3
    )
  }

  const handleCardNumberChange = (value: string) => {
    const cleaned = value.replace(/\s/g, "")
    if (cleaned.length <= 16 && /^\d*$/.test(cleaned)) {
      const formatted = cleaned.match(/.{1,4}/g)?.join(" ") || cleaned
      setCardNumber(formatted)
    }
  }

  const handleExpiryChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length <= 4) {
      const formatted = cleaned.length >= 2 ? `${cleaned.slice(0, 2)}/${cleaned.slice(2)}` : cleaned
      setExpiryDate(formatted)
    }
  }

  const handleCvvChange = (value: string) => {
    if (value.length <= 4 && /^\d*$/.test(value)) {
      setCvv(value)
    }
  }

  const handlePay = () => {
    if (isFormValid()) {
      onNext({ cardAddress }) // Added cardAddress to the onNext call
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">PASO 3 - PAGO</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Transaction Summary */}
        <div className="space-y-3 rounded-lg bg-secondary/50 p-4 mb-6">
          <h3 className="font-semibold text-lg mb-3">Resumen del envío</h3>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Monto a pagar:</span>
            <span className="font-semibold">
              {currencyInfo.symbol}
              {data.localAmount.toFixed(2)} {currencyInfo.currency}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Tipo de cambio:</span>
            <span className="font-semibold text-right">{getExchangeRateDisplay()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Comisión:</span>
            <span className="font-semibold">
              {currencyInfo.symbol}
              {data.commission.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border">
            <span className="text-sm font-medium">Monto a recibir:</span>
            {data.deliveryMethod === "cash" ? (
              <span className="text-lg font-bold text-primary">{amountInBOB.toFixed(2)} BOB</span>
            ) : (
              <span className="text-lg font-bold text-primary">{data.amountToReceive.toFixed(2)} USDT</span>
            )}
          </div>
        </div>

        {/* Payment Form */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Información de pago</h3>

          <div className="space-y-2">
            <Label htmlFor="card-number">
              Número de tarjeta <span className="text-destructive">*</span>
            </Label>
            <Input
              id="card-number"
              value={cardNumber}
              onChange={(e) => handleCardNumberChange(e.target.value)}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="card-name">
              Nombre en la tarjeta <span className="text-destructive">*</span>
            </Label>
            <Input
              id="card-name"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              placeholder="JUAN PEREZ"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="card-address">
              Dirección de domicilio <span className="text-destructive">*</span>
            </Label>
            <Input
              id="card-address"
              value={cardAddress}
              onChange={(e) => setCardAddress(e.target.value)}
              placeholder="Calle Principal 123, Apt 4B"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expiry">
                Fecha de vencimiento <span className="text-destructive">*</span>
              </Label>
              <Input
                id="expiry"
                value={expiryDate}
                onChange={(e) => handleExpiryChange(e.target.value)}
                placeholder="MM/AA"
                maxLength={5}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cvv">
                CVV <span className="text-destructive">*</span>
              </Label>
              <Input
                id="cvv"
                type="password"
                value={cvv}
                onChange={(e) => handleCvvChange(e.target.value)}
                placeholder="123"
                maxLength={4}
                required
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button onClick={onBack} variant="outline" className="flex-1 ripple text-lg py-6 bg-transparent">
            Volver
          </Button>
          <Button onClick={handlePay} disabled={!isFormValid()} className="flex-1 ripple text-lg py-6">
            Pagar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
