"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ArrowLeftRight, AlertCircle } from "lucide-react"
import type { Country, RemittanceData, DeliveryMethod } from "@/app/page"

interface Step1RemesaProps {
  data: RemittanceData
  onNext: (data: Partial<RemittanceData>) => void
}

const EXCHANGE_RATES: Record<Country, { rate: number; currency: string; symbol: string }> = {
  España: { rate: 0.86, currency: "EUR", symbol: "€" },
  "Estados Unidos": { rate: 1, currency: "USD", symbol: "$" },
  Argentina: { rate: 1530, currency: "ARS", symbol: "$" },
  Brasil: { rate: 5.4, currency: "BRL", symbol: "R$" },
  Chile: { rate: 1000, currency: "CLP", symbol: "$" },
  Perú: { rate: 3.39, currency: "PEN", symbol: "S/" },
}

const USDT_TO_BOB_RATE = 6.96

const COUNTRY_CODES: Record<Country, string> = {
  España: "+34",
  "Estados Unidos": "+1",
  Argentina: "+54",
  Brasil: "+55",
  Chile: "+56",
  Perú: "+51",
}

export default function Step1Remesa({ data, onNext }: Step1RemesaProps) {
  const [country, setCountry] = useState<Country>(data.country)
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("cash") // Updated default deliveryMethod from "wallet" to "cash"
  const [localAmount, setLocalAmount] = useState(data.localAmount > 0 ? data.localAmount.toString() : "")
  const [targetAmount, setTargetAmount] = useState(data.usdtAmount > 0 ? data.usdtAmount.toString() : "")
  const targetInputRef = useRef<HTMLInputElement>(null)
  const [isTargetEditing, setIsTargetEditing] = useState(false)

  const exchangeInfo = EXCHANGE_RATES[country]
  const exchangeRate = exchangeInfo.rate

  const getExchangeRateDisplay = () => {
    if (deliveryMethod === "cash") {
      // For cash delivery, show conversion from local currency to BOB
      const localToBob = USDT_TO_BOB_RATE * exchangeRate
      switch (country) {
        case "España":
          return `${exchangeRate.toFixed(2)} Euros = ${localToBob.toFixed(2)} BOB`
        case "Estados Unidos":
          return `1 USD = ${USDT_TO_BOB_RATE.toFixed(2)} BOB`
        case "Argentina":
          return `${exchangeRate.toFixed(0)} ARS = ${localToBob.toFixed(2)} BOB`
        case "Brasil":
          return `${exchangeRate.toFixed(2)} REALES = ${localToBob.toFixed(2)} BOB`
        case "Chile":
          return `${exchangeRate.toFixed(0)} CLP = ${localToBob.toFixed(2)} BOB`
        case "Perú":
          return `${exchangeRate.toFixed(2)} PEN = ${localToBob.toFixed(2)} BOB`
      }
    } else {
      // For wallet delivery, show conversion to USDT
      switch (country) {
        case "España":
          return `${exchangeRate.toFixed(2)} Euros = 1 USDT`
        case "Estados Unidos":
          return "1 USD = 1 USDT"
        case "Argentina":
          return `${exchangeRate.toFixed(0)} ARS = 1 USDT`
        case "Brasil":
          return `${exchangeRate.toFixed(2)} REALES = 1 USDT`
        case "Chile":
          return `${exchangeRate.toFixed(0)} CLP = 1 USDT`
        case "Perú":
          return `${exchangeRate.toFixed(2)} PEN = 1 USDT`
        default:
          return `${exchangeRate} ${exchangeInfo.currency} = 1 USDT`
      }
    }
  }

  useEffect(() => {
    if (localAmount && !isNaN(Number.parseFloat(localAmount)) && !isTargetEditing) {
      const local = Number.parseFloat(localAmount)
      if (deliveryMethod === "cash") {
        // Convert to BOB via USDT
        const usdt = local / exchangeRate
        const bob = usdt * USDT_TO_BOB_RATE
        setTargetAmount(bob.toFixed(2))
      } else {
        // Convert to USDT
        const usdt = local / exchangeRate
        setTargetAmount(usdt.toFixed(2))
      }
    }
  }, [localAmount, exchangeRate, isTargetEditing, deliveryMethod])

  const handleLocalAmountChange = (value: string) => {
    if (value && Number.parseFloat(value) < 0) return
    setLocalAmount(value)
    if (!isTargetEditing) {
      if (value && !isNaN(Number.parseFloat(value))) {
        const local = Number.parseFloat(value)
        if (deliveryMethod === "cash") {
          const usdt = local / exchangeRate
          const bob = usdt * USDT_TO_BOB_RATE
          setTargetAmount(bob.toFixed(2))
        } else {
          const usdt = local / exchangeRate
          setTargetAmount(usdt.toFixed(2))
        }
      } else {
        setTargetAmount("")
      }
    }
  }

  const handleTargetAmountChange = (value: string) => {
    if (value && Number.parseFloat(value) < 0) return
    setTargetAmount(value)
    if (value && !isNaN(Number.parseFloat(value))) {
      const target = Number.parseFloat(value)
      if (deliveryMethod === "cash") {
        // Convert BOB back to local currency
        const usdt = target / USDT_TO_BOB_RATE
        const local = usdt * exchangeRate
        setLocalAmount(local.toFixed(2))
      } else {
        // Convert USDT back to local currency
        const local = target * exchangeRate
        setLocalAmount(local.toFixed(2))
      }
    } else {
      setLocalAmount("")
    }
  }

  const handleTargetFocus = () => {
    setIsTargetEditing(true)
  }

  const handleTargetBlur = () => {
    setIsTargetEditing(false)
    if (targetAmount && !isNaN(Number.parseFloat(targetAmount))) {
      const target = Number.parseFloat(targetAmount)
      setTargetAmount(target.toFixed(2))
    }
  }

  const calculateCommission = () => {
    if (!localAmount || isNaN(Number.parseFloat(localAmount))) return 0
    const local = Number.parseFloat(localAmount)
    if (local <= 0) return 0
    const commissionPercent = local * 0.03
    const commissionFixed = 1 * exchangeRate
    return commissionPercent + commissionFixed
  }

  const calculateAmountToReceive = () => {
    if (!targetAmount || isNaN(Number.parseFloat(targetAmount))) return 0
    const target = Number.parseFloat(targetAmount)
    if (target <= 0) return 0
    const commissionInLocal = calculateCommission()

    if (deliveryMethod === "cash") {
      // For cash, commission is deducted from BOB amount
      const commissionInUsdt = commissionInLocal / exchangeRate
      const commissionInBob = commissionInUsdt * USDT_TO_BOB_RATE
      return target - commissionInBob
    } else {
      // For wallet, commission is deducted from USDT amount
      const commissionInUsdt = commissionInLocal / exchangeRate
      return target - commissionInUsdt
    }
  }

  const amountToReceive = calculateAmountToReceive()
  const isAmountValid = amountToReceive > 0 && localAmount && Number.parseFloat(localAmount) > 0

  const handleContinue = () => {
    const commission = calculateCommission()
    const amountToReceive = calculateAmountToReceive()

    if (amountToReceive <= 0) return

    onNext({
      country,
      deliveryMethod,
      localAmount: Number.parseFloat(localAmount) || 0,
      usdtAmount: Number.parseFloat(targetAmount) || 0,
      exchangeRate,
      commission,
      amountToReceive,
      senderCountryCode: COUNTRY_CODES[country],
    })
  }

  const targetCurrency = deliveryMethod === "cash" ? "BOB" : "USDT"

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">PASO 1 - REMESA</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Country and Delivery Method Selection */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_52px_1fr] gap-4 items-end">
          {/* Left: Country */}
          <div className="space-y-2">
            <Label htmlFor="country">País de origen</Label>
            <Select value={country} onValueChange={(value) => setCountry(value as Country)}>
              <SelectTrigger id="country">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="España">España</SelectItem>
                <SelectItem value="Estados Unidos">Estados Unidos</SelectItem>
                <SelectItem value="Argentina">Argentina</SelectItem>
                <SelectItem value="Brasil">Brasil</SelectItem>
                <SelectItem value="Chile">Chile</SelectItem>
                <SelectItem value="Perú">Perú</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Center: Empty space for alignment */}
          <div className="hidden md:block"></div>

          {/* Right: Delivery Method */}
          <div className="space-y-2">
            <Label htmlFor="delivery-method">Entrega en el destino (Bolivia)</Label>
            <Select value={deliveryMethod} onValueChange={(value) => setDeliveryMethod(value as DeliveryMethod)}>
              <SelectTrigger id="delivery-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="wallet">Enviar a billetera</SelectItem>
                <SelectItem value="cash">Entregar en efectivo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Monto a enviar with exchange icon */}
        <div className="space-y-2">
          <Label>Monto a enviar</Label>
          <div className="grid grid-cols-1 md:grid-cols-[1fr_52px_1fr] gap-4 items-end">
            {/* Left: Local Currency Amount */}
            <div className="space-y-2">
              <Label htmlFor="local-amount" className="text-sm text-muted-foreground">
                {exchangeInfo.currency}
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {exchangeInfo.symbol}
                </span>
                <Input
                  id="local-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={localAmount}
                  onChange={(e) => handleLocalAmountChange(e.target.value)}
                  className="pl-8 text-lg"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Center: Exchange Arrow Icon */}
            <div className="flex items-center justify-center pb-2">
              <div className="rounded-full bg-primary/10 p-2">
                <ArrowLeftRight className="h-5 w-5 text-primary" />
              </div>
            </div>

            {/* Right: Target Currency Amount */}
            <div className="space-y-2">
              <Label htmlFor="target-amount" className="text-sm text-muted-foreground">
                {targetCurrency}
              </Label>
              <Input
                ref={targetInputRef}
                id="target-amount"
                type="number"
                step="0.01"
                min="0"
                value={targetAmount}
                onChange={(e) => handleTargetAmountChange(e.target.value)}
                onFocus={handleTargetFocus}
                onBlur={handleTargetBlur}
                className="text-lg"
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {/* Transaction Details */}
        <div className="space-y-3 rounded-lg bg-secondary/50 p-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Tipo de cambio:</span>
            <span className="font-semibold text-right">{getExchangeRateDisplay()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Comisión ({exchangeInfo.currency}):</span>
            <span className="font-semibold">
              {exchangeInfo.symbol}
              {calculateCommission().toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border">
            <span className="text-sm font-medium">Monto a recibir ({targetCurrency}):</span>
            <span className={`text-lg font-bold ${amountToReceive <= 0 ? "text-destructive" : "text-primary"}`}>
              {amountToReceive.toFixed(2)} {targetCurrency}
            </span>
          </div>
        </div>

        {localAmount && Number.parseFloat(localAmount) > 0 && amountToReceive <= 0 && (
          <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-4 text-destructive">
            <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">Monto insuficiente</p>
              <p className="text-muted-foreground">
                El monto ingresado es muy bajo. La comisión supera el monto a enviar. Por favor, ingrese un monto mayor.
              </p>
            </div>
          </div>
        )}

        {/* Continue Button */}
        <Button onClick={handleContinue} className="w-full ripple text-lg py-6" disabled={!isAmountValid}>
          Continuar
        </Button>
      </CardContent>
    </Card>
  )
}
