# ระบบการขาย FM MONEY MANAGEMENT

## Overview
ระบบการจัดการบัญชีและการขายสำหรับ FM Money Management ที่มีระบบบัญชีน้ำ บัญชีกุ้ง เครื่องคิดเลข และการคำนวณค่าเช่าที่

## Current State
- **Status**: Fully functional
- **Date Updated**: November 18, 2025
- **Technology**: HTML, CSS, JavaScript, Python
- **Server**: Python custom HTTP server with no-cache headers on port 5000

## Features
- **บัญชีน้ำ (Water Account)**: ระบบจัดการบัญชีน้ำ
- **บัญชีกุ้ง (Shrimp Account)**: ระบบจัดการบัญชีกุ้ง
- **เครื่องคิดเลข (Calculator)**: เครื่องคำนวณในระบบ
- **ค่าที่ (Rent Goal)**: ระบบคำนวณค่าเช่าที่
- **Dark Mode**: รองรับโหมดมืด
- **ระบบจัดการหมวดหมู่**: จัดการหมวดหมู่สินค้า/บริการ

## Project Structure
```
.
├── index.html              # หน้าเว็บหลัก
├── server.py              # Python web server with no-cache
├── main.py                # Main Python file
├── assets/                # ไฟล์ทรัพยากร
│   ├── css/
│   │   └── custom.css     # CSS styles
│   ├── js/
│   │   └── app.js         # JavaScript application logic
│   └── images/
│       └── favicon.png    # Favicon
├── attached_assets/       # รูปภาพที่แนบมา
│   ├── IMG_3538_1763445242826.png
│   ├── IMG_3539_1763448326499.png
│   ├── IMG_3542_1763450055666.png
│   └── IMG_3549_1763459816395.png
├── favicon.ico            # Website icon
├── favicon.jpg            # Website icon (JPG)
├── favicon.png            # Website icon (PNG)
├── pyproject.toml         # Python project configuration
├── uv.lock                # UV lock file
└── replit.md              # This file
```

## How It Works
ระบบทำงานบน Python HTTP server ที่ปิดการใช้ cache เพื่อให้แสดงผลข้อมูลแบบ real-time และมี frontend ที่ใช้ Bootstrap 5 และ JavaScript สำหรับ UI/UX

## Running the Application
- Web server: `python server.py`
- Port: 5000
- Features: No-cache headers for real-time updates

## Recent Changes
- 2025-11-19: เพิ่มระบบคำนวณเป้ากำไรต่อวัน และตรวจสอบสถานะการเก็บเงินรายวัน (ติ๊กถูกเมื่อเก็บครบ)
- 2025-11-19: เพิ่มปุ่ม "แก้ไข" ในประวัติการเพิ่มเงินทั้ง 3 กล่อง (น้ำ, กุ้ง, อื่นๆ)
- 2025-11-19: เพิ่มปฏิทินรายเดือนในหน้าค่าที่ แสดงวันที่ทั้งหมด, ไฮไลท์วันที่ผ่านมา, วันนี้, และคำนวณวันที่เหลือ
- 2025-11-19: แยกประวัติการเพิ่มเงินในหน้าค่าที่เป็น 3 กล่อง (จากบัญชีน้ำ, กุ้ง, เหตุอื่น/ไม่ระบุ)
- 2025-11-19: ตั้งค่าเป้าหมายเริ่มต้นเป็น 10,000 บาท
- 2025-11-18: Extracted files from HtmlTestFile.zip
- 2025-11-18: Updated web server to use server.py with no-cache headers
- 2025-11-18: Reorganized project structure
