
export const defaultContractTemplates = {
  ENGLISH: {
    title: "Vehicle Rental Agreement",
    content: `VEHICLE RENTAL AGREEMENT

This agreement is made between {{businessName}} ("the Rental Company") and the customer identified below.

CUSTOMER INFORMATION
Name: {{customerName}}
Phone: {{customerPhone}}
CNIC: {{cnicNumber}}

VEHICLE INFORMATION
Vehicle: {{car}}
Registration Number: {{registrationNumber}}

RENTAL DETAILS
Booking Reference: {{bookingCode}}
Rental Start: {{startDate}}
Rental End: {{endDate}}
Pickup Location: {{pickupLocation}}
Return Location: {{dropoffLocation}}
Daily Rate: {{dailyRate}}
Total Rental Amount: {{totalAmount}}

TERMS AND CONDITIONS

1. The customer confirms that the information provided for this booking is accurate.
2. The customer agrees to use and return the vehicle in accordance with the arrangements agreed with the Rental Company.
3. The customer should report any accident, damage, mechanical issue, or other incident involving the vehicle to the Rental Company promptly.
4. Any changes to the rental period, pickup, or return arrangements must be agreed with the Rental Company.
5. The vehicle must be returned to the agreed location at the end of the rental period, unless another arrangement has been agreed.
6. Any additional conditions agreed by both parties should be recorded below before signing.

ADDITIONAL NOTES
{{notes}}

RENTAL COMPANY
Business: {{businessName}}
Phone: {{businessPhone}}
Address: {{businessAddress}}

CUSTOMER ACKNOWLEDGEMENT

I confirm that I have read and understood this agreement and agree to the terms recorded above.

Customer Name: ______________________________

Customer Signature: __________________________

Date: _______________________________________

Authorized Representative: ___________________

Representative Signature: ____________________

Date: _______________________________________`,
  },

  URDU: {
    title: "گاڑی کرایہ پر لینے کا معاہدہ",
    content: `گاڑی کرایہ پر لینے کا معاہدہ

یہ معاہدہ {{businessName}} (آئندہ "کرایہ پر دینے والا ادارہ") اور درج ذیل صارف کے درمیان طے پایا ہے۔

صارف کی معلومات
نام: {{customerName}}
فون نمبر: {{customerPhone}}
شناختی کارڈ نمبر: {{cnicNumber}}

گاڑی کی معلومات
گاڑی: {{car}}
رجسٹریشن نمبر: {{registrationNumber}}

کرایہ کی تفصیلات
بکنگ نمبر: {{bookingCode}}
کرایہ شروع ہونے کی تاریخ: {{startDate}}
کرایہ ختم ہونے کی تاریخ: {{endDate}}
گاڑی لینے کی جگہ: {{pickupLocation}}
گاڑی واپس کرنے کی جگہ: {{dropoffLocation}}
روزانہ کرایہ: {{dailyRate}}
کل کرایہ: {{totalAmount}}

شرائط و ضوابط

1۔ صارف تصدیق کرتا ہے کہ اس بکنگ کے لیے فراہم کردہ معلومات درست ہیں۔
2۔ صارف گاڑی کو طے شدہ انتظامات کے مطابق استعمال کرنے اور واپس کرنے کا پابند ہوگا۔
3۔ گاڑی کے کسی حادثے، نقصان، خرابی یا دیگر واقعے کی صورت میں صارف فوری طور پر کرایہ پر دینے والے ادارے کو اطلاع دے گا۔
4۔ کرایہ کی مدت، گاڑی لینے یا واپس کرنے کے انتظامات میں کسی بھی تبدیلی کے لیے ادارے کی رضامندی ضروری ہوگی۔
5۔ کرایہ کی مدت ختم ہونے پر گاڑی طے شدہ مقام پر واپس کی جائے گی، الا یہ کہ دونوں فریق کسی دوسرے انتظام پر متفق ہوں۔
6۔ دونوں فریقوں کے درمیان طے پانے والی اضافی شرائط دستخط سے پہلے نیچے درج کی جائیں گی۔

اضافی نوٹس
{{notes}}

کرایہ پر دینے والے ادارے کی معلومات
ادارے کا نام: {{businessName}}
فون نمبر: {{businessPhone}}
پتہ: {{businessAddress}}

صارف کی تصدیق

میں تصدیق کرتا/کرتی ہوں کہ میں نے یہ معاہدہ پڑھ اور سمجھ لیا ہے اور درج بالا شرائط سے اتفاق کرتا/کرتی ہوں۔

صارف کا نام: ______________________________

صارف کے دستخط: ____________________________

تاریخ: ___________________________________

ادارے کے نمائندے کا نام: ___________________

نمائندے کے دستخط: _________________________

تاریخ: ___________________________________`,
  },
} as const;
