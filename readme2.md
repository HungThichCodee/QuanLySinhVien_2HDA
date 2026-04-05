# 📊 SO SÁNH CHI TIẾT: DỰ ÁN CŨ (E-Commerce) vs DỰ ÁN MỚI (Quản Lý Sinh Viên)

> Tài liệu so sánh cấu trúc, kiến trúc, và nghiệp vụ giữa 2 hệ thống.

---

## 1. TỔNG QUAN SO SÁNH

| Hạng mục | DỰ ÁN CŨ (E-Commerce) | DỰ ÁN MỚI (Quản Lý Sinh Viên) |
|---|---|---|
| **Tên project** | `nnptud-c5` | `quanlysinhvien` |
| **Database** | `NNPTUD-C5` | `QuanLySinhVien` |
| **Nghiệp vụ** | Thương mại điện tử | Quản lý sinh viên (LMS) |
| **Số schemas** | 9 files (2 rỗng) | 13 files |
| **Số controllers** | 1 file (`users.js`) | 12 files |
| **Số routes** | 10 files (1 rỗng) | 16 files |
| **Số utils** | 8 files (3 rỗng) | 5 files |
| **Roles** | ObjectId ref → `roles` collection | String enum `['ADMIN','TEACHER','STUDENT']` |
| **Real-time** | ❌ Không có | ✅ Socket.io |
| **Transactions** | 2 chỗ (register, products) | 5 chỗ (register, teachers, students, enrollments, departments) |

---

## 2. SO SÁNH CÂY THƯ MỤC

```
DỰ ÁN CŨ (E-Commerce)                    DỰ ÁN MỚI (Quản Lý Sinh Viên)
========================                    ================================
project-root/                              project-root/
│                                          │
├── bin/                                   ├── bin/
│   └── www                                │   └── www              ← +Socket.io
│                                          │
├── controllers/                           ├── controllers/
│   └── users.js        ← CHỈ 1 FILE      │   ├── users.js
│                                          │   ├── departments.js   ← MỚI
│                                          │   ├── classes.js       ← MỚI
│                                          │   ├── teachers.js      ← MỚI
│                                          │   ├── students.js      ← MỚI
│                                          │   ├── semesters.js     ← MỚI
│                                          │   ├── subjects.js      ← MỚI
│                                          │   ├── courseclasses.js ← MỚI
│                                          │   ├── enrollments.js   ← MỚI
│                                          │   ├── grades.js        ← MỚI
│                                          │   ├── attendances.js   ← MỚI
│                                          │   └── notifications.js ← MỚI
│                                          │
├── routes/                                ├── routes/
│   ├── index.js                           │   ├── index.js
│   ├── auth.js                            │   ├── auth.js
│   ├── users.js                           │   ├── users.js
│   ├── products.js     ← XÓA             │   ├── departments.js   ← THAY THẾ
│   ├── categories.js   ← XÓA             │   ├── classes.js       ← MỚI
│   ├── carts.js        ← XÓA             │   ├── teachers.js      ← MỚI
│   ├── roles.js        ← XÓA             │   ├── students.js      ← MỚI
│   ├── messages.js                        │   ├── semesters.js     ← MỚI
│   ├── upload.js                          │   ├── subjects.js      ← MỚI
│   └── inventories.js  ← XÓA (rỗng)     │   ├── courseclasses.js ← MỚI
│                                          │   ├── enrollments.js   ← MỚI
│                                          │   ├── grades.js        ← MỚI
│                                          │   ├── attendances.js   ← MỚI
│                                          │   ├── notifications.js ← MỚI
│                                          │   ├── messages.js      ← GIỮ +Socket
│                                          │   └── upload.js        ← GIỮ (đổi Excel)
│                                          │
├── schemas/                               ├── schemas/
│   ├── users.js                           │   ├── users.js         ← SỬA (role enum)
│   ├── products.js     ← XÓA             │   ├── departments.js   ← THAY THẾ
│   ├── categories.js   ← XÓA             │   ├── classes.js       ← MỚI
│   ├── carts.js        ← XÓA             │   ├── teachers.js      ← MỚI
│   ├── inventories.js  ← XÓA             │   ├── students.js      ← MỚI
│   ├── roles.js        ← XÓA             │   ├── semesters.js     ← MỚI
│   ├── messages.js                        │   ├── subjects.js      ← MỚI
│   ├── reservations.js ← XÓA             │   ├── courseclasses.js ← MỚI
│   └── payments.js     ← XÓA (rỗng)     │   ├── enrollments.js   ← MỚI
│                                          │   ├── grades.js        ← MỚI
│                                          │   ├── attendances.js   ← MỚI
│                                          │   ├── notifications.js ← MỚI
│                                          │   └── messages.js      ← GIỮ
│                                          │
├── utils/                                 ├── utils/
│   ├── authHandler.js                     │   ├── authHandler.js   ← SỬA (role string)
│   ├── validator.js                       │   ├── validator.js     ← SỬA (role enum)
│   ├── uploadHandler.js                   │   ├── uploadHandler.js ← GIỮ
│   ├── mailHandler.js                     │   ├── mailHandler.js   ← GIỮ
│   ├── idHandler.js    ← XÓA             │   └── socketHandler.js ← MỚI
│   ├── data.js         ← XÓA             │
│   ├── constants.js    ← XÓA (rỗng)     │
│   └── message.js      ← XÓA (rỗng)     │
│                                          │
├── uploads/                               ├── uploads/
├── app.js                                 ├── app.js              ← SỬA (14 routes)
├── package.json                           ├── package.json        ← SỬA (+socket.io)
└── README.md                              ├── README.md           ← GIỮ (Blueprint cũ)
                                           └── readme2.md          ← MỚI (file này)
```

---

## 3. SO SÁNH SCHEMAS (DATA LAYER)

### 3.1. Ánh xạ Schema: Cũ → Mới

| # | Schema CŨ | Schema MỚI | Quan hệ |
|---|---|---|---|
| 1 | `users.js` (role: ObjectId ref) | `users.js` (role: String enum) | **SỬA** |
| 2 | `roles.js` | *(xóa — role nằm trong users)* | **XÓA** |
| 3 | `categories.js` | `departments.js` | **THAY THẾ** (Danh mục → Khoa) |
| 4 | `products.js` | `subjects.js` | **THAY THẾ** (Sản phẩm → Môn học) |
| 5 | `carts.js` | `enrollments.js` | **THAY THẾ** (Giỏ hàng → Đăng ký HP) |
| 6 | `inventories.js` | `courseclasses.js` | **THAY THẾ** (Kho hàng → Lớp HP) |
| 7 | `messages.js` | `messages.js` | **GIỮ** |
| 8 | `reservations.js` | `grades.js` | **THAY THẾ** (Đặt hàng → Điểm) |
| 9 | `payments.js` (rỗng) | `attendances.js` | **THAY THẾ** (Thanh toán → Điểm danh) |
| 10 | — | `classes.js` | **MỚI** (Lớp hành chính) |
| 11 | — | `teachers.js` | **MỚI** (Giáo viên) |
| 12 | — | `students.js` | **MỚI** (Sinh viên) |
| 13 | — | `semesters.js` | **MỚI** (Học kỳ) |
| 14 | — | `notifications.js` | **MỚI** (Thông báo Socket) |

### 3.2. Chi tiết fields từng Schema MỚI

| Schema | Fields | Ref | Export |
|---|---|---|---|
| `users.js` | username, password, email, fullName, avatarUrl, status, **role (enum)**, loginCount, lockTime, isDeleted, forgotPasswordToken/Exp | — | `mongoose.model()` (không `new`) |
| `departments.js` | name, description, isDeleted | — | `new mongoose.model()` |
| `classes.js` | name, department, isDeleted | `department` | `new mongoose.model()` |
| `teachers.js` | user, fullName, phone, email, department, isDeleted | `user`, `department` | `new mongoose.model()` |
| `students.js` | user, studentCode, fullName, phone, email, dateOfBirth, class, isDeleted | `user`, `class` | `new mongoose.model()` |
| `semesters.js` | name, startDate, endDate, isDeleted | — | `new mongoose.model()` |
| `subjects.js` | name, subjectCode, credits, isDeleted | — | `new mongoose.model()` |
| `courseclasses.js` | semester, subject, teacher, maxStudents, currentStudents, room, schedule, isDeleted | `semester`, `subject`, `teacher` | `new mongoose.model()` |
| `enrollments.js` | student, courseClass, isDeleted | `student`, `courseclass` | `new mongoose.model()` |
| `grades.js` | enrollment, attendanceScore, midtermScore, finalScore, averageScore, isDeleted | `enrollment` | `new mongoose.model()` |
| `attendances.js` | enrollment, date, status (enum), note | `enrollment` | `new mongoose.model()` |
| `notifications.js` | user, title, content, isRead, isDeleted | `user` | `new mongoose.model()` |
| `messages.js` | from, to, messageContent (nested) | `user` | `new mongoose.model()` |

---

## 4. SO SÁNH CONTROLLERS

| Dự án CŨ | Dự án MỚI |
|---|---|
| **1 file duy nhất**: `controllers/users.js` | **12 files**: users, departments, classes, teachers, students, semesters, subjects, courseclasses, enrollments, grades, attendances, notifications |

### Chi tiết hàm trong từng Controller MỚI:

| Controller | Hàm PascalCase |
|---|---|
| `users.js` | CreateAnUser, FindUserByUsername, FindUserByEmail, FindUserByToken, FindUserById |
| `departments.js` | CreateADepartment, FindDepartmentById, FindAllDepartments |
| `classes.js` | CreateAClass, FindClassById, FindClassesByDepartment |
| `teachers.js` | CreateATeacher, FindTeacherById, FindTeacherByUserId |
| `students.js` | CreateAStudent, FindStudentById, FindStudentByUserId, FindStudentByCode |
| `semesters.js` | CreateASemester, FindSemesterById |
| `subjects.js` | CreateASubject, FindSubjectById |
| `courseclasses.js` | CreateACourseClass, FindCourseClassById, FindCourseClassesByTeacher, FindCourseClassesBySemester |
| `enrollments.js` | CreateAnEnrollment, FindEnrollmentById, FindEnrollmentsByStudent, FindEnrollmentsByCourseClass |
| `grades.js` | CreateAGrade, FindGradeById, FindGradeByEnrollment |
| `attendances.js` | CreateAnAttendance, FindAttendancesByEnrollment |
| `notifications.js` | CreateANotification, FindNotificationsByUser, FindUnreadByUser |

---

## 5. SO SÁNH API ENDPOINTS

### 5.1. Endpoints GIỮ NGUYÊN (cùng pattern)

| Method | Path | Cũ | Mới | Ghi chú |
|---|---|---|---|---|
| POST | `/api/v1/auth/register` | User + Cart | User + Student | Transaction giữ nguyên |
| POST | `/api/v1/auth/login` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/auth/logout` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/auth/changepassword` | ✅ | ✅ | 100% giống |
| GET | `/api/v1/auth/me` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/auth/forgotpassword` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/auth/resetpassword/:token` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/messages` | ✅ | ✅ | +Socket.io emit |
| GET | `/api/v1/messages/:userid` | ✅ | ✅ | 100% giống |
| GET | `/api/v1/messages` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/upload/one_file` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/upload/multiple_file` | ✅ | ✅ | 100% giống |
| GET | `/api/v1/upload/:filename` | ✅ | ✅ | 100% giống |
| POST | `/api/v1/upload/excel` | Import Products | Import Students | Đổi nghiệp vụ |

### 5.2. Endpoints XÓA (E-Commerce)

| Method | Path | Lý do xóa |
|---|---|---|
| CRUD | `/api/v1/products/*` | Không còn nghiệp vụ sản phẩm |
| CRUD | `/api/v1/categories/*` | Thay bằng departments |
| GET/POST | `/api/v1/carts/*` | Thay bằng enrollments |
| CRUD | `/api/v1/roles/*` | Role nằm trong user schema |

### 5.3. Endpoints MỚI (Quản Lý Sinh Viên)

| Method | Path | Auth | Mô tả |
|---|---|---|---|
| **DEPARTMENTS** | | | |
| GET | `/api/v1/departments` | ❌ | Lấy danh sách khoa |
| GET | `/api/v1/departments/:id` | ❌ | Lấy khoa theo ID |
| POST | `/api/v1/departments` | ✅ ADMIN | Tạo khoa |
| PUT | `/api/v1/departments/:id` | ✅ ADMIN | Cập nhật khoa |
| DELETE | `/api/v1/departments/:id` | ✅ ADMIN | Xóa khoa (transaction cascade) |
| **CLASSES** | | | |
| GET | `/api/v1/classes` | ❌ | Lấy danh sách lớp |
| GET | `/api/v1/classes/:id` | ❌ | Lấy lớp theo ID |
| POST | `/api/v1/classes` | ✅ ADMIN | Tạo lớp |
| PUT | `/api/v1/classes/:id` | ✅ ADMIN | Cập nhật lớp |
| DELETE | `/api/v1/classes/:id` | ✅ ADMIN | Xóa lớp |
| **TEACHERS** | | | |
| GET | `/api/v1/teachers` | ✅ | Lấy danh sách GV |
| GET | `/api/v1/teachers/:id` | ❌ | Lấy GV theo ID |
| POST | `/api/v1/teachers` | ✅ ADMIN | Tạo GV (transaction: User + Teacher) |
| PUT | `/api/v1/teachers/:id` | ✅ ADMIN | Cập nhật GV |
| DELETE | `/api/v1/teachers/:id` | ✅ ADMIN | Xóa GV |
| **STUDENTS** | | | |
| GET | `/api/v1/students` | ✅ | Lấy danh sách SV |
| GET | `/api/v1/students/:id` | ❌ | Lấy SV theo ID |
| POST | `/api/v1/students` | ✅ ADMIN | Tạo SV (transaction: User + Student) |
| PUT | `/api/v1/students/:id` | ✅ ADMIN | Cập nhật SV |
| DELETE | `/api/v1/students/:id` | ✅ ADMIN | Xóa SV |
| **SEMESTERS** | | | |
| GET | `/api/v1/semesters` | ❌ | Lấy danh sách học kỳ |
| GET | `/api/v1/semesters/:id` | ❌ | Lấy học kỳ theo ID |
| POST | `/api/v1/semesters` | ✅ ADMIN | Tạo học kỳ |
| PUT | `/api/v1/semesters/:id` | ✅ ADMIN | Cập nhật học kỳ |
| DELETE | `/api/v1/semesters/:id` | ✅ ADMIN | Xóa học kỳ |
| **SUBJECTS** | | | |
| GET | `/api/v1/subjects` | ❌ | Lấy danh sách môn học |
| GET | `/api/v1/subjects/:id` | ❌ | Lấy môn học theo ID |
| POST | `/api/v1/subjects` | ✅ ADMIN | Tạo môn học |
| PUT | `/api/v1/subjects/:id` | ✅ ADMIN | Cập nhật môn học |
| DELETE | `/api/v1/subjects/:id` | ✅ ADMIN | Xóa môn học |
| **COURSE CLASSES** | | | |
| GET | `/api/v1/courseclasses` | ❌ | Lấy DS lớp HP (query: semester, teacher) |
| GET | `/api/v1/courseclasses/my/teaching` | ✅ TEACHER | Lấy lớp HP giảng dạy |
| GET | `/api/v1/courseclasses/:id` | ❌ | Lấy lớp HP theo ID |
| POST | `/api/v1/courseclasses` | ✅ ADMIN | Tạo lớp HP |
| PUT | `/api/v1/courseclasses/:id` | ✅ ADMIN | Cập nhật lớp HP |
| DELETE | `/api/v1/courseclasses/:id` | ✅ ADMIN | Xóa lớp HP |
| **ENROLLMENTS** | | | |
| GET | `/api/v1/enrollments` | ✅ | Lấy DS đăng ký của SV |
| GET | `/api/v1/enrollments/courseclass/:id` | ✅ | DS SV trong lớp HP |
| POST | `/api/v1/enrollments/register` | ✅ STUDENT | Đăng ký HP (transaction) |
| POST | `/api/v1/enrollments/cancel` | ✅ STUDENT | Hủy đăng ký HP (transaction) |
| **GRADES** | | | |
| GET | `/api/v1/grades/enrollment/:id` | ✅ | Điểm theo enrollment |
| GET | `/api/v1/grades/courseclass/:id` | ✅ TEACHER/ADMIN | Bảng điểm lớp HP |
| PUT | `/api/v1/grades/:id` | ✅ TEACHER/ADMIN | Cập nhật điểm (+Socket.io) |
| GET | `/api/v1/grades/my` | ✅ STUDENT | Xem điểm cá nhân |
| **ATTENDANCES** | | | |
| GET | `/api/v1/attendances/enrollment/:id` | ✅ | Lịch sử điểm danh |
| GET | `/api/v1/attendances/courseclass/:id` | ✅ TEACHER/ADMIN | Điểm danh cả lớp HP |
| POST | `/api/v1/attendances` | ✅ TEACHER/ADMIN | Điểm danh đơn |
| POST | `/api/v1/attendances/bulk` | ✅ TEACHER/ADMIN | Điểm danh hàng loạt |
| PUT | `/api/v1/attendances/:id` | ✅ TEACHER/ADMIN | Sửa điểm danh |
| **NOTIFICATIONS** | | | |
| GET | `/api/v1/notifications` | ✅ | DS thông báo |
| GET | `/api/v1/notifications/unread` | ✅ | Thông báo chưa đọc |
| PUT | `/api/v1/notifications/:id/read` | ✅ | Đánh dấu đã đọc |
| POST | `/api/v1/notifications` | ✅ ADMIN/TEACHER | Gửi thông báo (+Socket.io) |
| DELETE | `/api/v1/notifications/:id` | ✅ | Xóa thông báo |

---

## 6. SO SÁNH DEPENDENCIES (`package.json`)

| Package | Cũ | Mới | Thay đổi |
|---|---|---|---|
| `bcrypt` | ^6.0.0 | ^6.0.0 | GIỮ |
| `cookie-parser` | ~1.4.4 | ~1.4.4 | GIỮ |
| `debug` | ~2.6.9 | ~2.6.9 | GIỮ |
| `ejs` | ~2.6.1 | ❌ | **XÓA** (REST API thuần) |
| `exceljs` | ^4.4.0 | ^4.4.0 | GIỮ |
| `express` | ~4.16.1 | ~4.16.1 | GIỮ |
| `express-validator` | ^7.3.1 | ^7.3.1 | GIỮ |
| `http-errors` | ~1.6.3 | ~1.6.3 | GIỮ |
| `jsonwebtoken` | ^9.0.3 | ^9.0.3 | GIỮ |
| `mongoose` | ^9.2.4 | ^9.2.4 | GIỮ |
| `morgan` | ~1.9.1 | ~1.9.1 | GIỮ |
| `multer` | ^2.1.1 | ^2.1.1 | GIỮ |
| `nodemailer` | ^8.0.2 | ^8.0.2 | GIỮ |
| `nodemon` | ^3.1.11 | ^3.1.11 | GIỮ |
| `slugify` | ^1.6.6 | ❌ | **XÓA** (không cần slug) |
| `socket.io` | ❌ | ^4.8.1 | **MỚI** (real-time) |

---

## 7. SO SÁNH CODING PATTERNS

### 7.1. Patterns giữ nguyên 100%

| Pattern | Chi tiết |
|---|---|
| **Async function** (không arrow) | `async function (req, res, next) { ... }` |
| **var/let xen kẽ** | `var express`, `var router`, `let model` |
| **Import model** | `let xxxModel = require('../schemas/xxx')` |
| **Response thành công** | `res.send(data)` — trả thẳng, không wrapper |
| **Error format 1** | `res.status(404).send({ message: "..." })` |
| **Error format 2** | `res.status(404).send("string error")` |
| **Error format 3** | `res.status(400).send({ message: err.message })` |
| **Soft delete** | `isDeleted: true` + `findOne({ isDeleted: false })` |
| **Transaction** | `startSession() → startTransaction() → commit/abort` |
| **Pre-hook hash** | `userSchema.pre('save')` + `pre('findOneAndUpdate')` |
| **JWT hard-code** | Secret = `'secret'`, Expiry = `'1h'` |
| **Cookie** | Name = `TOKEN_LOGIN`, MaxAge = `24*3600*1000` |
| **Account lock** | 3 lần sai → lock 1 giờ |
| **checkLogin** | Cookie ưu tiên → fallback Authorization header |
| **checkRole** | Higher-order function `(...requiredRole)` |
| **validatedResult** | `status(404)` cho validation errors |

### 7.2. Patterns thay đổi

| Hạng mục | Cũ | Mới | Lý do |
|---|---|---|---|
| **Role** | `req.user.role.name` (populated Object) | `req.user.role` (String trực tiếp) | Role enum, không cần populate |
| **Register** | Tạo User + Cart | Tạo User + Student | Đổi nghiệp vụ |
| **Controller** | Chỉ 1 file `users.js` | 12 files cho tất cả module | Yêu cầu user |
| **index.js** | `res.render('index')` (EJS) | `res.send({ message: '...' })` (JSON) | REST API thuần |
| **Excel import** | Import Products + Inventories | Import Students | Đổi nghiệp vụ |
| **Messages** | Không có Socket | +`io.emit('new_message')` | Yêu cầu Socket |
| **app.js** | Có view engine + static | Không có (API only) | Không cần EJS |

---

## 8. SO SÁNH SOCKET.IO (TÍNH NĂNG MỚI)

| Event | Emit tại | Trigger | Payload |
|---|---|---|---|
| `register` | Client → Server | User đăng nhập | `userId` |
| `join_class` | Client → Server | SV vào lớp HP | `courseClassId` |
| `grade_updated` | `routes/grades.js` PUT | Teacher cập nhật điểm | `{ gradeId, message }` |
| `new_notification` | `routes/notifications.js` POST | Admin/Teacher gửi thông báo | `{ title, content }` |
| `new_message` | `routes/messages.js` POST | User gửi tin nhắn | `{ from, message }` |

### Room strategy:
- `notification_{userId}` — Mỗi user 1 room riêng cho thông báo
- `class_{courseClassId}` — Room theo lớp HP (reserved cho tương lai)

---

## 9. SO SÁNH TRANSACTION FLOWS

### 9.1. Dự án CŨ — 2 transaction

| Vị trí | Flow |
|---|---|
| `routes/auth.js` POST /register | User → Cart |
| `routes/products.js` POST / | Product → Inventory |

### 9.2. Dự án MỚI — 5 transactions

| Vị trí | Flow |
|---|---|
| `routes/auth.js` POST /register | User → Student |
| `routes/teachers.js` POST / | User → Teacher |
| `routes/students.js` POST / | User → Student |
| `routes/enrollments.js` POST /register | Enrollment → Grade → CourseClass.currentStudents++ |
| `routes/enrollments.js` POST /cancel | Enrollment.isDeleted → CourseClass.currentStudents-- |
| `routes/departments.js` DELETE /:id | Department → cascade Classes + Teachers |

---

## 10. SO SÁNH PHÂN QUYỀN (RBAC)

### 10.1. Dự án CŨ — 2 roles (động)

```
Roles collection: ADMIN, USER, MODERATOR (quản lý bằng CRUD)
Phân quyền: checkRole("ADMIN", "MODERATOR")
```

### 10.2. Dự án MỚI — 3 roles (tĩnh)

| Role | Quyền |
|---|---|
| **ADMIN** | CRUD tất cả modules, broadcast notifications, quản lý users/teachers/students |
| **TEACHER** | Xem lớp HP dạy, cập nhật điểm, điểm danh, gửi thông báo lớp |
| **STUDENT** | Đăng ký/hủy HP, xem điểm, xem thông báo, nhắn tin |

---

> **Kết luận**: Dự án mới giữ nguyên ~90% coding patterns, naming conventions, và luồng xử lý từ dự án cũ. Thay đổi chính nằm ở nghiệp vụ (E-Commerce → LMS), thêm Socket.io, mở rộng controllers, và chuyển role từ collection sang enum.
