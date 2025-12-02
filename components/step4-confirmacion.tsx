"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Download, Share2 } from "lucide-react"
import type { RemittanceData } from "@/app/page"
import { useRef } from "react"

interface Step4ConfirmacionProps {
  data: RemittanceData
}

const EXCHANGE_RATES: Record<string, { currency: string; symbol: string }> = {
  España: { currency: "EUR", symbol: "€" },
  "Estados Unidos": { currency: "USD", symbol: "$" },
  Argentina: { currency: "ARS", symbol: "$" },
  Brasil: { currency: "BRL", symbol: "R$" },
  Chile: { currency: "CLP", symbol: "$" },
  Perú: { currency: "PEN", symbol: "S/" },
}

export default function Step4Confirmacion({ data }: Step4ConfirmacionProps) {
  const voucherRef = useRef<HTMLDivElement>(null)
  const currencyInfo = EXCHANGE_RATES[data.country]

  const generateOrderNumber = () => {
    return Math.floor(1000000 + Math.random() * 9000000).toString()
  }

  const generateWithdrawalCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
    const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
    return `${part1}-${part2}`
  }

  const orderNumber = generateOrderNumber()
  const withdrawalCode = generateWithdrawalCode()
  const currentDate = new Date().toLocaleString("es-BO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })

  const isWalletDelivery = data.deliveryMethod === "wallet"
  const targetCurrency = isWalletDelivery ? "USDT" : "BOB"
  const targetAmount = data.amountToReceive

  const handleDownload = async () => {
    if (!voucherRef.current) return

    try {
      const html2canvas = (await import("html2canvas")).default
      const canvas = await html2canvas(voucherRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      })

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url
          link.download = `voucher-remesa-${orderNumber}.jpg`
          link.click()
          URL.revokeObjectURL(url)
        }
      }, "image/jpeg")
    } catch (error) {
      console.error("Error generating voucher:", error)
    }
  }

  const handleShare = async () => {
    if (!voucherRef.current) return

    try {
      const html2canvas = (await import("html2canvas")).default
      const canvas = await html2canvas(voucherRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
      })

      canvas.toBlob(async (blob) => {
        if (blob) {
          const file = new File([blob], `voucher-remesa-${orderNumber}.jpg`, { type: "image/jpeg" })

          if (navigator.share && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: "Voucher de Remesa",
              text: "Comparte este voucher con el beneficiario para que este pueda cobrar la remesa.",
            })
          } else {
            handleDownload()
          }
        }
      }, "image/jpeg")
    } catch (error) {
      console.error("Error sharing voucher:", error)
    }
  }

  const getExchangeRateDisplay = () => {
    if (isWalletDelivery) {
      switch (data.country) {
        case "España":
          return `${data.exchangeRate.toFixed(2)} Euros = 1 USDT`
        case "Estados Unidos":
          return "1 USD = 1 USDT"
        case "Argentina":
          return `${data.exchangeRate.toFixed(0)} ARS = 1 USDT`
        case "Brasil":
          return `${data.exchangeRate.toFixed(2)} REALES = 1 USDT`
        case "Chile":
          return `${data.exchangeRate.toFixed(0)} CLP = 1 USDT`
        case "Perú":
          return `${data.exchangeRate.toFixed(2)} PEN = 1 USDT`
        default:
          return `${data.exchangeRate} ${currencyInfo.currency} = 1 USDT`
      }
    } else {
      // Cash delivery - show rate to BOB
      const usdtToBob = 6.96
      const localToBob = data.exchangeRate * usdtToBob
      switch (data.country) {
        case "España":
          return `${localToBob.toFixed(2)} Euros = 1 BOB`
        case "Estados Unidos":
          return `${usdtToBob.toFixed(2)} USD = 1 BOB`
        case "Argentina":
          return `${localToBob.toFixed(0)} ARS = 1 BOB`
        case "Brasil":
          return `${localToBob.toFixed(2)} REALES = 1 BOB`
        case "Chile":
          return `${localToBob.toFixed(0)} CLP = 1 BOB`
        case "Perú":
          return `${localToBob.toFixed(2)} PEN = 1 BOB`
        default:
          return `${localToBob.toFixed(2)} ${currencyInfo.currency} = 1 BOB`
      }
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">CONFIRMACIÓN DE PAGO</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Success Message */}
        <div className="text-center space-y-4 py-6">
          <div className="flex justify-center">
            <CheckCircle2 className="h-20 w-20 text-green-500" />
          </div>
          <h3 className="text-2xl font-bold text-green-600">¡Pago recibido!</h3>
          <p className="text-muted-foreground max-w-md mx-auto text-balance">
            Tu remesa será procesada en los próximos minutos. Un email de confirmación te será enviado cuando el pago
            haya sido completado en el destino.
          </p>
        </div>

        {/* Transaction Summary */}
        <div className="space-y-3 rounded-lg bg-secondary/50 p-4">
          <h3 className="font-semibold text-lg mb-3">Resumen final</h3>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Monto pagado:</span>
            <span className="font-semibold">
              {currencyInfo.symbol}
              {data.localAmount.toFixed(2)} {currencyInfo.currency}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Tipo de cambio:</span>
            <span className="font-semibold">{getExchangeRateDisplay()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Comisión:</span>
            <span className="font-semibold">
              {currencyInfo.symbol}
              {data.commission.toFixed(2)}
            </span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-border">
            <span className="text-sm font-medium">Monto recibido:</span>
            <span className="text-lg font-bold text-primary">
              {targetAmount.toFixed(2)} {targetCurrency}
            </span>
          </div>
          {isWalletDelivery && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Red:</span>
              <span className="font-semibold">Polygon</span>
            </div>
          )}
        </div>

        {/* Voucher Preview */}
        <div className="flex justify-center">
          <div ref={voucherRef} className="bg-white p-6 rounded-lg border-2 border-border w-[302px]">
            <div className="flex justify-center mb-4">
              <img
                src="/images/screenshot-202025-10-20-20at-2010.png"
                alt="QR Code"
                className="w-48 h-48 object-contain"
              />
            </div>
            <div className="border-t-2 border-dashed border-gray-300 pt-4 space-y-2 text-black font-mono text-xs">
              <div className="text-center font-bold text-sm mb-2">ORDEN DE REMESA N°: {orderNumber}</div>
              <div className="text-center text-xs mb-3">Fecha: {currentDate}</div>
              <div className="border-t border-gray-300 my-2" />

              <div className="font-bold mt-3">REMITENTE:</div>
              <div className="ml-2 space-y-1">
                <div>Nombre: {data.senderName}</div>
                <div>
                  {data.senderDocumentType}: {data.senderDocument}
                </div>
                <div>
                  Teléfono: {data.senderCountryCode} {data.senderPhone}
                </div>
                <div>País de origen: {data.country}</div>
                <div>
                  Monto enviado: {data.localAmount.toFixed(2)} {currencyInfo.currency}
                </div>
                <div>TASA DE CAMBIO: {getExchangeRateDisplay()}</div>
                <div>
                  Comisión: {data.commission.toFixed(2)} {currencyInfo.currency}
                </div>
                <div>
                  Monto a enviar: {targetAmount.toFixed(2)} {targetCurrency}
                </div>
              </div>

              <div className="border-t border-gray-300 my-2" />

              <div className="font-bold mt-3">BENEFICIARIO:</div>
              <div className="ml-2 space-y-1">
                {isWalletDelivery ? (
                  <>
                    <div>Dirección de billetera:</div>
                    <div className="break-all text-[9px]">{data.walletAddress || "No especificada"}</div>
                    <div>
                      Teléfono: {data.recipientCountryCode} {data.recipientPhone}
                    </div>
                    <div>Correo: {data.recipientEmail}</div>
                    <div>País destino: Bolivia</div>
                    <div>
                      Monto a recibir: {targetAmount.toFixed(2)} {targetCurrency}
                    </div>
                    <div>Red: Polygon</div>
                  </>
                ) : (
                  <>
                    <div>Código QR para retiro en efectivo</div>
                    <div>
                      Teléfono: {data.recipientCountryCode} {data.recipientPhone}
                    </div>
                    <div>Correo: {data.recipientEmail}</div>
                    <div>País destino: Bolivia</div>
                    <div>
                      Monto a recibir: {targetAmount.toFixed(2)} {targetCurrency}
                    </div>
                  </>
                )}
              </div>

              <div className="border-t border-gray-300 my-2" />

              <div className="text-center font-bold mt-3">Código de retiro: {withdrawalCode}</div>

              <div className="border-t border-gray-300 my-2" />

              <div className="text-center mt-3">
                <div className="font-bold">Agente emisor: QUAN FinTech Solutions.</div>
                <div className="text-primary">https://www.quan.com.bo</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button onClick={handleDownload} variant="outline" className="flex-1 ripple text-lg py-6 bg-transparent">
            <Download className="mr-2 h-5 w-5" />
            Descargar
          </Button>
          <Button onClick={handleShare} className="flex-1 ripple text-lg py-6">
            <Share2 className="mr-2 h-5 w-5" />
            Compartir
          </Button>
        </div>

        <Button
          onClick={() => window.location.reload()}
          variant="secondary"
          className="w-full ripple text-lg py-6 mt-4"
        >
          Finalizar
        </Button>
      </CardContent>
    </Card>
  )
}
