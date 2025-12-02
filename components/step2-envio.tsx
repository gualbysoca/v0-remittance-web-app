"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { QrCode, Upload } from "lucide-react"
import type { RemittanceData } from "@/app/page"

interface Step2EnvioProps {
  data: RemittanceData
  onNext: (data: Partial<RemittanceData>) => void
  onBack: () => void
}

const COUNTRY_CODES = [
  { code: "+1", country: "Estados Unidos" },
  { code: "+34", country: "España" },
  { code: "+54", country: "Argentina" },
  { code: "+55", country: "Brasil" },
  { code: "+56", country: "Chile" },
  { code: "+51", country: "Perú" },
  { code: "+591", country: "Bolivia" },
]

export default function Step2Envio({ data, onNext, onBack }: Step2EnvioProps) {
  const [formData, setFormData] = useState({
    senderName: data.senderName || "",
    senderDocumentType: data.senderDocumentType || "Carnet de identidad",
    senderDocument: data.senderDocument || "",
    senderPhone: data.senderPhone || "",
    senderEmail: data.senderEmail || "",
    senderCountryCode: data.senderCountryCode || "+1",
    recipientName: data.recipientName || "",
    recipientDocumentType: data.recipientDocumentType || "Carnet de identidad",
    recipientDocument: data.recipientDocument || "",
    recipientPhone: data.recipientPhone || "",
    recipientEmail: data.recipientEmail || "",
    recipientCountryCode: data.recipientCountryCode || "+591",
    walletAddress: data.walletAddress || "",
    qrImage: data.qrImage || "",
  })

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value })
  }

  const handlePhoneChange = (field: string, value: string) => {
    const cleaned = value.replace(/\D/g, "")
    setFormData({ ...formData, [field]: cleaned })
  }

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const isValidPhone = (phone: string) => {
    return phone.length >= 7 && phone.length <= 15
  }

  const isFormValid = () => {
    const senderFieldsFilled =
      formData.senderName.trim() !== "" &&
      formData.senderDocument.trim() !== "" &&
      formData.senderPhone.trim() !== "" &&
      formData.senderEmail.trim() !== ""

    const senderEmailValid = isValidEmail(formData.senderEmail)
    const senderPhoneValid = isValidPhone(formData.senderPhone)

    const recipientContactFilled = formData.recipientPhone.trim() !== "" && formData.recipientEmail.trim() !== ""
    const recipientEmailValid = isValidEmail(formData.recipientEmail)
    const recipientPhoneValid = isValidPhone(formData.recipientPhone)

    if (data.deliveryMethod === "wallet") {
      // For wallet: require wallet address
      return (
        senderFieldsFilled &&
        senderEmailValid &&
        senderPhoneValid &&
        recipientContactFilled &&
        recipientEmailValid &&
        recipientPhoneValid &&
        formData.walletAddress.trim() !== ""
      )
    } else {
      // For cash: require QR image
      return (
        senderFieldsFilled &&
        senderEmailValid &&
        senderPhoneValid &&
        recipientContactFilled &&
        recipientEmailValid &&
        recipientPhoneValid &&
        formData.qrImage.trim() !== ""
      )
    }
  }

  const handleContinue = () => {
    if (isFormValid()) {
      onNext(formData)
    }
  }

  const handleQRScan = () => {
    alert("Función de escaneo QR en desarrollo")
  }

  const handleQRUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData({ ...formData, qrImage: reader.result as string })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">PASO 2 - ENVÍO</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-6">
          {/* Title Row */}
          <div className="grid md:grid-cols-2 gap-8">
            <h3 className="text-lg font-semibold border-b pb-2">Datos del emisor</h3>
            <h3 className="text-lg font-semibold border-b pb-2">Datos del beneficiario</h3>
          </div>

          {/* Forms Grid with Divider */}
          <div className="grid md:grid-cols-2 gap-8 relative">
            {/* Sender Data */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="sender-name">
                  Nombre completo <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="sender-name"
                  value={formData.senderName}
                  onChange={(e) => handleChange("senderName", e.target.value)}
                  placeholder="Juan Pérez"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Documento de identidad <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.senderDocumentType}
                    onValueChange={(value) => handleChange("senderDocumentType", value)}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Carnet de identidad">Carnet de identidad</SelectItem>
                      <SelectItem value="Pasaporte">Pasaporte</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    id="sender-document"
                    value={formData.senderDocument}
                    onChange={(e) => handleChange("senderDocument", e.target.value)}
                    placeholder="1234567"
                    className="flex-1"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sender-phone">
                  Teléfono móvil <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.senderCountryCode}
                    onValueChange={(value) => handleChange("senderCountryCode", value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_CODES.map((item) => (
                        <SelectItem key={item.code} value={item.code}>
                          {item.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    id="sender-phone"
                    type="tel"
                    value={formData.senderPhone}
                    onChange={(e) => handlePhoneChange("senderPhone", e.target.value)}
                    placeholder="123456789"
                    className={`flex-1 ${formData.senderPhone && !isValidPhone(formData.senderPhone) ? "border-destructive" : ""}`}
                    required
                  />
                </div>
                {formData.senderPhone && !isValidPhone(formData.senderPhone) && (
                  <p className="text-xs text-destructive">El número debe tener entre 7 y 15 dígitos</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sender-email">
                  Correo electrónico <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="sender-email"
                  type="email"
                  value={formData.senderEmail}
                  onChange={(e) => handleChange("senderEmail", e.target.value)}
                  placeholder="juan@ejemplo.com"
                  className={formData.senderEmail && !isValidEmail(formData.senderEmail) ? "border-destructive" : ""}
                  required
                />
                {formData.senderEmail && !isValidEmail(formData.senderEmail) && (
                  <p className="text-xs text-destructive">Por favor ingrese un correo electrónico válido</p>
                )}
              </div>
            </div>

            <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-border" />

            {/* Recipient Data - Conditional rendering based on delivery method */}
            <div className="space-y-4">
              {data.deliveryMethod === "wallet" ? (
                <>
                  {/* Wallet Address Field */}
                  <div className="space-y-2">
                    <Label htmlFor="wallet-address">
                      Dirección de billetera <span className="text-destructive">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="wallet-address"
                        value={formData.walletAddress}
                        onChange={(e) => handleChange("walletAddress", e.target.value)}
                        placeholder="Ej. 0x1234abcd..."
                        className="flex-1"
                        required
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={handleQRScan}
                        className="shrink-0 bg-transparent"
                      >
                        <QrCode className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">Ingresa la dirección de tu billetera USDT</p>
                    <div className="bg-muted/50 rounded-lg p-3 flex gap-2">
                      <div className="shrink-0 mt-0.5">
                        <svg
                          className="h-4 w-4 text-muted-foreground"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        <p className="font-semibold">La red utilizada por defecto es Polygon</p>
                        <p>Asegúrate de que tu billetera sea compatible con esta red.</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* QR Code Upload Field for Cash Delivery */}
                  <div className="space-y-2">
                    <Label htmlFor="qr-upload">
                      Código QR para depósito <span className="text-destructive">*</span>
                    </Label>
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <label htmlFor="qr-file-upload" className="flex-1">
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full justify-start bg-transparent"
                            asChild
                          >
                            <span>
                              <Upload className="h-4 w-4 mr-2" />
                              Subir imagen QR
                            </span>
                          </Button>
                        </label>
                        <input
                          id="qr-file-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleQRUpload}
                        />
                      </div>
                      {formData.qrImage && (
                        <div className="border rounded-lg p-2 bg-muted/30">
                          <img
                            src={formData.qrImage || "/placeholder.svg"}
                            alt="QR Code"
                            className="w-32 h-32 object-contain mx-auto"
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Escanea o sube el código QR del agente donde se realizará el depósito en efectivo
                    </p>
                  </div>
                </>
              )}

              {/* Phone and Email fields - always shown */}
              <div className="space-y-2">
                <Label htmlFor="recipient-phone">
                  Teléfono móvil <span className="text-destructive">*</span>
                </Label>
                <div className="flex gap-2">
                  <Select
                    value={formData.recipientCountryCode}
                    onValueChange={(value) => handleChange("recipientCountryCode", value)}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_CODES.map((item) => (
                        <SelectItem key={item.code} value={item.code}>
                          {item.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    id="recipient-phone"
                    type="tel"
                    value={formData.recipientPhone}
                    onChange={(e) => handlePhoneChange("recipientPhone", e.target.value)}
                    placeholder="123456789"
                    className={`flex-1 ${formData.recipientPhone && !isValidPhone(formData.recipientPhone) ? "border-destructive" : ""}`}
                    required
                  />
                </div>
                {formData.recipientPhone && !isValidPhone(formData.recipientPhone) && (
                  <p className="text-xs text-destructive">El número debe tener entre 7 y 15 dígitos</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient-email">
                  Correo electrónico <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="recipient-email"
                  type="email"
                  value={formData.recipientEmail}
                  onChange={(e) => handleChange("recipientEmail", e.target.value)}
                  placeholder="maria@ejemplo.com"
                  className={
                    formData.recipientEmail && !isValidEmail(formData.recipientEmail) ? "border-destructive" : ""
                  }
                  required
                />
                {formData.recipientEmail && !isValidEmail(formData.recipientEmail) && (
                  <p className="text-xs text-destructive">Por favor ingrese un correo electrónico válido</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4">
          <Button onClick={onBack} variant="outline" className="flex-1 ripple text-lg py-6 bg-transparent">
            Volver
          </Button>
          <Button onClick={handleContinue} disabled={!isFormValid()} className="flex-1 ripple text-lg py-6">
            Continuar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
