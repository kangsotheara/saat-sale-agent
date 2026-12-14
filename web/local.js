import {products} from './products.js'
import {productLanguage,countryName} from './locale.js'
const copy=`Home|Trang chủ|ទំព័រដើម|ໜ້າຫຼັກ
Inbox|Yêu cầu|សំណើ|ຄຳຂໍ
Pipeline|Cơ hội|ឱកាស|ໂອກາດ
Schedule|Lịch hẹn|កាលវិភាគ|ຕາຕະລາງ
Tools|Công cụ|ឧបករណ៍|ເຄື່ອງມື
Vietnam pilot|Thí điểm tại Việt Nam|សាកល្បងនៅវៀតណាម|ທົດລອງຢູ່ຫວຽດນາມ
New lead|Thêm khách|បន្ថែមអតិថិជន|ເພີ່ມລູກຄ້າ
Orders this month|Đơn hàng tháng này|ការបញ្ជាទិញខែនេះ|ຄຳສັ່ງຊື້ເດືອນນີ້
Target|Mục tiêu|គោលដៅ|ເປົ້າໝາຍ
Units ordered|Máy đã đặt|ម៉ាស៊ីនបានបញ្ជាទិញ|ເຄື່ອງທີ່ສັ່ງ
Units installed|Máy đã lắp|ម៉ាស៊ីនបានដំឡើង|ຕິດຕັ້ງແລ້ວ
Open leads|Đang xử lý|កំពុងតាមដាន|ກຳລັງຕິດຕາມ
Est. commission|Hoa hồng dự kiến|កម្រៃជើងសារប៉ាន់ស្មាន|ຄ່ານາຍໜ້າຄາດຄະເນ
New requests|Yêu cầu mới|សំណើថ្មី|ຄຳຂໍໃໝ່
View inbox|Xem hộp thư|មើលសំណើ|ເບິ່ງຄຳຂໍ
Today’s schedule|Lịch hôm nay|កាលវិភាគថ្ងៃនេះ|ຕາຕະລາງມື້ນີ້
View all|Xem tất cả|មើលទាំងអស់|ເບິ່ງທັງໝົດ
Quick tools|Công cụ nhanh|ឧបករណ៍រហ័ស|ເຄື່ອງມືດ່ວນ
Products|Sản phẩm|ផលិតផល|ສິນຄ້າ
ROI calculator|Tính hoàn vốn|គណនាចំណេញ|ຄິດໄລ່ທຶນ
New quote|Báo giá mới|សម្រង់តម្លៃថ្មី|ໃບສະເໜີລາຄາໃໝ່
Call|Gọi điện|ហៅទូរសព្ទ|ໂທ
Site visit|Khảo sát|ចុះទីតាំង|ລົງພື້ນທີ່
Quote follow-up|Theo dõi báo giá|តាមដានតម្លៃ|ຕິດຕາມລາຄາ
Meeting|Gặp khách|ជួបអតិថិជន|ພົບລູກຄ້າ
Agent profile|Hồ sơ nhân viên|ប្រវត្តិភ្នាក់ងារ|ປະຫວັດຕົວແທນ
Language|Ngôn ngữ|ភាសា|ພາສາ
Demo country|Thị trường|ប្រទេស|ປະເທດ
Currency|Tiền tệ|រូបិយប័ណ្ណ|ສະກຸນເງິນ
Contact channels|Kênh liên hệ|ទំនាក់ទំនង|ຊ່ອງທາງຕິດຕໍ່
Sales and commission|Doanh số và hoa hồng|ការលក់និងកម្រៃ|ຍອດຂາຍແລະຄ່ານາຍໜ້າ
SAAT Business owner preview|Góc nhìn chủ máy|មើលក្នុងនាមម្ចាស់|ເບິ່ງໃນນາມເຈົ້າຂອງ
Owner preview|Chủ máy|ម្ចាស់ម៉ាស៊ីន|ເຈົ້າຂອງ
Owner request|Yêu cầu của chủ máy|សំណើម្ចាស់|ຄຳຂໍເຈົ້າຂອງ
All|Tất cả|ទាំងអស់|ທັງໝົດ
New|Mới|ថ្មី|ໃໝ່
Reviewed|Đã xem|បានពិនិត្យ|ກວດແລ້ວ
Contacted|Đã liên hệ|បានទាក់ទង|ຕິດຕໍ່ແລ້ວ
Quoted|Đã báo giá|បានផ្តល់តម្លៃ|ສະເໜີລາຄາແລ້ວ
Won|Đã chốt|លក់បាន|ຂາຍແລ້ວ
Lost|Không mua|មិនទិញ|ບໍ່ຊື້
Confirmed|Đã xác nhận|បានបញ្ជាក់|ຢືນຢັນແລ້ວ
Pending|Đang chờ|កំពុងរង់ចាំ|ກຳລັງລໍຖ້າ
Installed|Đã lắp|បានដំឡើង|ຕິດຕັ້ງແລ້ວ
Activity|Hoạt động|សកម្មភាព|ກິດຈະກຳ
Today|Hôm nay|ថ្ងៃនេះ|ມື້ນີ້
Add task|Thêm lịch|បន្ថែមការងារ|ເພີ່ມວຽກ
New task|Lịch mới|ការងារថ្មី|ວຽກໃໝ່
Save schedule|Lưu lịch|រក្សាទុក|ບັນທຶກ
Complete task|Hoàn thành|បញ្ចប់ការងារ|ສຳເລັດ
Reschedule|Đổi lịch|ប្តូរកាលវិភាគ|ປ່ຽນເວລາ
Outcome|Kết quả|លទ្ធផល|ຜົນ
Date|Ngày|កាលបរិច្ឆេទ|ວັນທີ
Time (UTC+7)|Giờ (UTC+7)|ម៉ោង (UTC+7)|ເວລາ (UTC+7)
Mark as reviewed|Đánh dấu đã xem|បានពិនិត្យរួច|ກວດແລ້ວ
Log contact|Ghi liên hệ|កត់ត្រាទំនាក់ទំនង|ບັນທຶກການຕິດຕໍ່
Create quote|Tạo báo giá|បង្កើតសម្រង់តម្លៃ|ສ້າງໃບສະເໜີລາຄາ
Site survey|Khảo sát vị trí|ពិនិត្យទីតាំង|ສຳຫຼວດສະຖານທີ່
Save survey|Lưu khảo sát|រក្សាទុក|ບັນທຶກ
View as owner|Xem như chủ máy|មើលក្នុងនាមម្ចាស់|ເບິ່ງແບບເຈົ້າຂອງ
Close as lost|Đóng cơ hội|បិទឱកាស|ປິດໂອກາດ
View quote|Xem báo giá|មើលតម្លៃ|ເບິ່ງລາຄາ
Save quote|Lưu báo giá|រក្សាទុកតម្លៃ|ບັນທຶກລາຄາ
Revise quote|Sửa báo giá|កែតម្លៃ|ແກ້ໄຂລາຄາ
View lead|Xem khách hàng|មើលអតិថិជន|ເບິ່ງລູກຄ້າ
Confirm order|Xác nhận đơn hàng|បញ្ជាក់ការបញ្ជាទិញ|ຢືນຢັນການສັ່ງຊື້
Schedule installation|Đặt lịch lắp đặt|កំណត់ពេលដំឡើង|ນັດຕິດຕັ້ງ
Customer|Khách hàng|អតិថិជន|ລູກຄ້າ
Customer name|Tên khách hàng|ឈ្មោះអតិថិជន|ຊື່ລູກຄ້າ
Business name|Tên cơ sở|ឈ្មោះអាជីវកម្ម|ຊື່ທຸລະກິດ
Location|Địa điểm|ទីតាំង|ສະຖານທີ່
Lead source|Nguồn khách|ប្រភពអតិថិជន|ແຫຼ່ງລູກຄ້າ
Walk-in|Khách trực tiếp|មកផ្ទាល់|ມາເອງ
Referral|Giới thiệu|ការណែនាំ|ແນະນຳ
Phone|Điện thoại|ទូរសព្ទ|ໂທລະສັບ
Save lead|Lưu khách hàng|រក្សាទុកអតិថិជន|ບັນທຶກລູກຄ້າ
+ Add equipment|+ Thêm thiết bị|+ បន្ថែមឧបករណ៍|+ ເພີ່ມອຸປະກອນ
Equipment · Quantity|Thiết bị · Số lượng|ឧបករណ៍ · ចំនួន|ອຸປະກອນ · ຈຳນວນ
Discount|Giảm giá|បញ្ចុះតម្លៃ|ສ່ວນຫຼຸດ
Delivery & setup|Giao hàng và lắp đặt|ដឹកនិងដំឡើង|ສົ່ງແລະຕິດຕັ້ງ
Valid through|Hiệu lực đến|មានសុពលភាពដល់|ໃຊ້ໄດ້ເຖິງ
Quote total|Tổng báo giá|តម្លៃសរុប|ລາຄາລວມ
Product catalog|Danh mục sản phẩm|បញ្ជីផលិតផល|ລາຍການສິນຄ້າ
Notifications|Thông báo|ការជូនដំណឹង|ການແຈ້ງເຕືອນ
My performance|Kết quả của tôi|លទ្ធផលរបស់ខ្ញុំ|ຜົນງານຂອງຂ້ອຍ
Monthly sales|Doanh thu tháng|ចំណូលប្រចាំខែ|ລາຍຮັບຕໍ່ເດືອນ
Monthly net|Lợi nhuận tháng|ចំណេញប្រចាំខែ|ກຳໄລຕໍ່ເດືອນ
Simple payback|Thời gian hoàn vốn|ពេលសងដើម|ໄລຍະຄືນທຶນ
Annual return|Tỷ suất năm|ចំណេញប្រចាំឆ្នាំ|ຜົນຕອບແທນປະຈຳປີ
Preferred contact|Kênh ưu tiên|មធ្យោបាយទំនាក់ទំនងដែលចូលចិត្ត|ຊ່ອງທາງຕິດຕໍ່ທີ່ຕ້ອງການ
In app|Trong ứng dụng|ក្នុងកម្មវិធី|ໃນແອັບ
Customer requested contact on this channel|Khách đã yêu cầu liên hệ qua kênh này|អតិថិជនបានស្នើឱ្យទាក់ទងតាមមធ្យោបាយនេះ|ລູກຄ້າຂໍໃຫ້ຕິດຕໍ່ຜ່ານຊ່ອງທາງນີ້
Equipment and setup requests from SAAT Business|Yêu cầu thiết bị và lắp đặt từ SAAT Business|សំណើឧបករណ៍ និងការដំឡើងពី SAAT Business|ຄຳຂໍອຸປະກອນ ແລະ ການຕິດຕັ້ງຈາກ SAAT Business
Track leads, quotes and confirmed orders|Theo dõi khách hàng, báo giá và đơn đã xác nhận|តាមដានអតិថិជន សម្រង់តម្លៃ និងការបញ្ជាទិញ|ຕິດຕາມລູກຄ້າ ໃບສະເໜີລາຄາ ແລະ ຄຳສັ່ງຊື້
Calls, visits and follow-ups · UTC+7|Cuộc gọi, khảo sát và chăm sóc khách · UTC+7|ការហៅទូរសព្ទ ចុះទីតាំង និងតាមដាន · UTC+7|ໂທ ລົງພື້ນທີ່ ແລະ ຕິດຕາມ · UTC+7
Sales resources for Vietnam|Tài liệu bán hàng tại Việt Nam|ឯកសារលក់សម្រាប់វៀតណាម|ເອກະສານການຂາຍສຳລັບຫວຽດນາມ
Consultation notes (optional)|Ghi chú tư vấn (không bắt buộc)|កំណត់ត្រាប្រឹក្សា (មិនបាច់បំពេញក៏បាន)|ບັນທຶກການປຶກສາ (ບໍ່ບັງຄັບ)
Use fictional details. This demo saves data in this browser only.|Chỉ nhập dữ liệu giả định. Bản thử nghiệm lưu dữ liệu trên trình duyệt này.|សូមប្រើព័ត៌មានសន្មត។ ទិន្នន័យរក្សាទុកតែក្នុងកម្មវិធីរុករកនេះ។|ໃຊ້ຂໍ້ມູນສົມມຸດ. ຂໍ້ມູນເກັບໄວ້ໃນບຣາວເຊີນີ້ເທົ່ານັ້ນ.
Private demo · Sample data stays in this browser. Calls, messages, orders and installation handoffs are simulated.|Bản thử nghiệm riêng. Dữ liệu chỉ lưu trên trình duyệt. Các cuộc gọi, tin nhắn, đơn hàng và việc bàn giao đều được mô phỏng.|ទិន្នន័យគំរូរក្សាទុកតែក្នុងកម្មវិធីរុករកនេះ។ ការហៅ សារ ការបញ្ជាទិញ និងការប្រគល់ការងារដំឡើងគឺជាការសាកល្បង។|ຂໍ້ມູນເກັບໄວ້ໃນບຣາວເຊີນີ້. ການໂທ ສົ່ງຂໍ້ຄວາມ ສັ່ງຊື້ ແລະ ສົ່ງຕໍ່ວຽກຕິດຕັ້ງເປັນການຈຳລອງ.
Each country has a separate sample inbox, pipeline and schedule.|Mỗi nước có hộp thư, cơ hội và lịch hẹn riêng.|ប្រទេសនីមួយៗមានសំណើ ឱកាសលក់ និងកាលវិភាគគំរូដាច់ដោយឡែក។|ແຕ່ລະປະເທດມີຄຳຂໍ ໂອກາດຂາຍ ແລະ ຕາຕະລາງຕົວຢ່າງແຍກກັນ.
Equipment · Quantity · Unit price (VND)|Thiết bị · Số lượng · Đơn giá (VND)|ឧបករណ៍ · ចំនួន · តម្លៃឯកតា (VND)|ອຸປະກອນ · ຈຳນວນ · ລາຄາຕໍ່ໜ່ວຍ (VND)
Daily liters|Số lít mỗi ngày|ចំនួនលីត្រក្នុងមួយថ្ងៃ|ລິດຕໍ່ມື້
Price per unit (VND)|Đơn giá (VND)|តម្លៃឯកតា (VND)|ລາຄາຕໍ່ໜ່ວຍ (VND)
Installed cost (VND)|Chi phí đầu tư (VND)|ថ្លៃទិញរួមទាំងដំឡើង (VND)|ຕົ້ນທຶນລວມຄ່າຕິດຕັ້ງ (VND)
Monthly fixed costs (VND)|Chi phí cố định tháng (VND)|ចំណាយថេរប្រចាំខែ (VND)|ຄ່າໃຊ້ຈ່າຍຄົງທີ່ຕໍ່ເດືອນ (VND)
Variable cost per unit (VND)|Biến phí mỗi đơn vị (VND)|ចំណាយប្រែប្រួលក្នុងមួយឯកតា (VND)|ຕົ້ນທຶນຜັນແປຕໍ່ໜ່ວຍ (VND)
Compare site scenarios|So sánh các phương án|ប្រៀបធៀបទីតាំង|ປຽບທຽບສະຖານທີ່
New consultation|Yêu cầu tư vấn|សំណើប្រឹក្សាថ្មី|ຂໍຄຳປຶກສາໃໝ່
Send demo request|Gửi yêu cầu thử|ផ្ញើសំណើសាកល្បង|ສົ່ງຄຳຂໍທົດລອງ
My request|Yêu cầu của tôi|សំណើរបស់ខ្ញុំ|ຄຳຂໍຂອງຂ້ອຍ
Delivered|Đã nhận|បានទទួល|ໄດ້ຮັບແລ້ວ
Open in agent app|Mở trong ứng dụng nhân viên|បើកក្នុងកម្មវិធីភ្នាក់ងារ|ເປີດໃນແອັບຕົວແທນ
Request for another business|Yêu cầu cho cơ sở khác|សំណើសម្រាប់អាជីវកម្មផ្សេង|ຂໍສຳລັບທຸລະກິດອື່ນ
Terms (optional)|Điều khoản (không bắt buộc)|លក្ខខណ្ឌ (ស្រេចចិត្ត)|ເງື່ອນໄຂ (ບໍ່ບັງຄັບ)
Notes (optional)|Ghi chú (không bắt buộc)|ចំណាំ (ស្រេចចិត្ត)|ໝາຍເຫດ (ບໍ່ບັງຄັບ)
Space and access checked|Đã kiểm tra diện tích và lối vào|បានពិនិត្យទំហំ និងច្រកចូល|ກວດພື້ນທີ່ ແລະ ທາງເຂົ້າແລ້ວ
Utilities confirmed|Đã kiểm tra điện nước|បានបញ្ជាក់ប្រព័ន្ធទឹកភ្លើង|ຢືນຢັນນ້ຳ ແລະ ໄຟຟ້າແລ້ວ
Owner approval received|Chủ địa điểm đã đồng ý|ម្ចាស់ទីតាំងបានយល់ព្រម|ເຈົ້າຂອງສະຖານທີ່ອະນຸຍາດແລ້ວ
Delivery route confirmed|Đã kiểm tra đường giao hàng|បានបញ្ជាក់ផ្លូវដឹកជញ្ជូន|ຢືນຢັນເສັ້ນທາງຂົນສົ່ງແລ້ວ
Site notes and outstanding work|Ghi chú và công việc còn lại|កំណត់ត្រាទីតាំង និងការងារនៅសល់|ບັນທຶກສະຖານທີ່ ແລະ ວຽກທີ່ຍັງເຫຼືອ
Contact notes|Ghi chú liên hệ|កំណត់ត្រាទំនាក់ទំនង|ບັນທຶກການຕິດຕໍ່
Save activity|Lưu hoạt động|រក្សាទុកសកម្មភាព|ບັນທຶກກິດຈະກຳ
Channel|Kênh liên hệ|មធ្យោបាយ|ຊ່ອງທາງ
Connected|Đã kết nối|បានទាក់ទង|ຕິດຕໍ່ໄດ້
No answer|Không trả lời|មិនឆ្លើយតប|ບໍ່ຮັບສາຍ
Call back requested|Hẹn gọi lại|ស្នើឱ្យហៅត្រឡប់វិញ|ຂໍໃຫ້ໂທກັບ
Interested|Quan tâm|ចាប់អារម្មណ៍|ສົນໃຈ
Not ready|Chưa sẵn sàng|មិនទាន់រួចរាល់|ຍັງບໍ່ພ້ອມ
Upcoming|Sắp tới|នាពេលខាងមុខ|ກຳລັງຈະມາເຖິງ
Customer confirmation / reference|Xác nhận của khách hàng / mã tham chiếu|ការបញ្ជាក់របស់អតិថិជន / លេខយោង|ການຢືນຢັນຂອງລູກຄ້າ / ເລກອ້າງອີງ
Confirm demo order|Xác nhận đơn hàng thử|បញ្ជាក់ការបញ្ជាទិញសាកល្បង|ຢືນຢັນຄຳສັ່ງຊື້ທົດລອງ
Monthly performance|Kết quả tháng|លទ្ធផលប្រចាំខែ|ຜົນງານປະຈຳເດືອນ
Order value|Giá trị đơn hàng|តម្លៃបញ្ជាទិញ|ມູນຄ່າຄຳສັ່ງຊື້
Monthly target|Mục tiêu tháng|គោលដៅប្រចាំខែ|ເປົ້າໝາຍປະຈຳເດືອນ
Orders|Đơn hàng|ការបញ្ជាទិញ|ຄຳສັ່ງຊື້
View orders|Xem đơn hàng|មើលការបញ្ជាទិញ|ເບິ່ງຄຳສັ່ງຊື້
Commission workflow|Quy trình hoa hồng|របៀបគិតកម្រៃជើងសារ|ຂັ້ນຕອນຄ່ານາຍໜ້າ
Country and language|Quốc gia và ngôn ngữ|ប្រទេស និងភាសា|ປະເທດ ແລະ ພາສາ
Agent profile and country|Hồ sơ và quốc gia|ប្រវត្តិរូប និងប្រទេស|ໂປຣໄຟລ໌ ແລະ ປະເທດ
Back|Quay lại|ត្រឡប់ក្រោយ|ກັບຄືນ
Close|Đóng|បិទ|ປິດ
Cancel|Hủy|បោះបង់|ຍົກເລີກ
Just now|Vừa xong|ឥឡូវនេះ|ຫາກໍ່
All requests reviewed.|Đã xem tất cả yêu cầu.|បានពិនិត្យសំណើទាំងអស់។|ກວດທຸກຄຳຂໍແລ້ວ.
Try an owner request|Thử gửi yêu cầu|សាកផ្ញើសំណើ|ລອງສົ່ງຄຳຂໍ
Installation|Lắp đặt|ការដំឡើង|ການຕິດຕັ້ງ
Done|Đã xong|រួចរាល់|ສຳເລັດ
Previous week|Tuần trước|សប្តាហ៍មុន|ອາທິດກ່ອນ
Next week|Tuần sau|សប្តាហ៍ក្រោយ|ອາທິດໜ້າ
Past due|Quá hạn|ហួសកំណត់|ເກີນກຳນົດ
No tasks scheduled.|Chưa có lịch hẹn.|មិនមានការណាត់ទេ។|ຍັງບໍ່ມີນັດ.
Add a task|Thêm lịch|បន្ថែមការងារ|ເພີ່ມວຽກ
Search|Tìm kiếm|ស្វែងរក|ຄົ້ນຫາ
Search name, phone, product or location|Tìm tên, số điện thoại, sản phẩm hoặc địa điểm|រកឈ្មោះ ទូរសព្ទ ផលិតផល ឬទីតាំង|ຄົ້ນຫາຊື່ ເບີໂທ ສິນຄ້າ ຫຼື ສະຖານທີ່
No matching leads.|Không tìm thấy khách hàng.|រកអតិថិជនមិនឃើញ។|ບໍ່ພົບລູກຄ້າ.
No matching requests.|Không tìm thấy yêu cầu.|រកសំណើមិនឃើញ។|ບໍ່ພົບຄຳຂໍ.
Sales resources for Cambodia|Tài liệu bán hàng tại Campuchia|ឯកសារលក់សម្រាប់កម្ពុជា|ເອກະສານການຂາຍສຳລັບກຳປູເຈຍ
Sales resources for Laos|Tài liệu bán hàng tại Lào|ឯកសារលក់សម្រាប់ឡាវ|ເອກະສານການຂາຍສຳລັບລາວ
Platform roles, economics and rollout (English)|Vai trò, hiệu quả và triển khai (tiếng Anh)|តួនាទី និងផែនការ (អង់គ្លេស)|ບົດບາດ ແລະ ແຜນງານ (ພາສາອັງກິດ)
Equipment, site requirements and demo pricing|Thiết bị, yêu cầu mặt bằng và giá mẫu|ឧបករណ៍ តម្រូវការទីតាំង និងតម្លៃគំរូ|ອຸປະກອນ ເງື່ອນໄຂສະຖານທີ່ ແລະ ລາຄາຕົວຢ່າງ
Estimate monthly earnings and payback|Ước tính lợi nhuận tháng và thời gian hoàn vốn|ប៉ាន់ស្មានចំណេញប្រចាំខែ និងរយៈពេលសងដើម|ຄາດຄະເນກຳໄລຕໍ່ເດືອນ ແລະ ໄລຍະຄືນທຶນ
Prepare a quote for an open lead|Lập báo giá cho khách đang tư vấn|រៀបចំសម្រង់តម្លៃជូនអតិថិជន|ກຽມໃບສະເໜີລາຄາໃຫ້ລູກຄ້າ
Sales, orders, monthly target and commission|Doanh số, đơn hàng, mục tiêu và hoa hồng|ការលក់ ការបញ្ជាទិញ គោលដៅ និងកម្រៃជើងសារ|ຍອດຂາຍ ຄຳສັ່ງຊື້ ເປົ້າໝາຍ ແລະ ຄ່ານາຍໜ້າ
Try the SAAT Business request flow|Thử gửi yêu cầu từ SAAT Business|សាកផ្ញើសំណើពី SAAT Business|ລອງສົ່ງຄຳຂໍຈາກ SAAT Business
Change country, language or reset this demo|Đổi quốc gia, ngôn ngữ hoặc đặt lại dữ liệu|ប្តូរប្រទេស ភាសា ឬកំណត់ទិន្នន័យឡើងវិញ|ປ່ຽນປະເທດ ພາສາ ຫຼື ຕັ້ງຄ່າຂໍ້ມູນໃໝ່
Select a lead|Chọn khách hàng|ជ្រើសអតិថិជន|ເລືອກລູກຄ້າ
Copy phone|Sao chép số điện thoại|ចម្លងលេខទូរសព្ទ|ສຳເນົາເບີໂທ
Equipment interest|Thiết bị quan tâm|ឧបករណ៍ដែលចាប់អារម្មណ៍|ອຸປະກອນທີ່ສົນໃຈ
Product details|Chi tiết sản phẩm|ព័ត៌មានផលិតផល|ລາຍລະອຽດສິນຄ້າ
Suitable locations|Địa điểm phù hợp|ទីតាំងសមស្រប|ສະຖານທີ່ເໝາະສົມ
Site requirements|Yêu cầu mặt bằng|តម្រូវការទីតាំង|ເງື່ອນໄຂສະຖານທີ່
Usage estimate|Ước tính nhu cầu|ប៉ាន់ស្មានការប្រើប្រាស់|ຄາດຄະເນການໃຊ້
Equipment|Thiết bị|ឧបករណ៍|ອຸປະກອນ
Product|Sản phẩm|ផលិតផល|ສິນຄ້າ
Quantity|Số lượng|ចំនួន|ຈຳນວນ
Unit price|Đơn giá|តម្លៃឯកតា|ລາຄາຕໍ່ໜ່ວຍ
Remove item|Xóa mục|លុបចេញ|ລຶບລາຍການ
Daily kg|Số kg mỗi ngày|គីឡូក្រាមក្នុងមួយថ្ងៃ|ກິໂລຕໍ່ມື້
Daily loads|Số lượt giặt mỗi ngày|ចំនួនបោកក្នុងមួយថ្ងៃ|ຮອບຊັກຕໍ່ມື້
Daily cups|Số ly mỗi ngày|កែវក្នុងមួយថ្ងៃ|ຈອກຕໍ່ມື້
Daily kWh|Số kWh mỗi ngày|kWh ក្នុងមួយថ្ងៃ|kWh ຕໍ່ມື້
Daily refills|Số lần nạp mỗi ngày|ចំនួនបំពេញក្នុងមួយថ្ងៃ|ຈຳນວນຄັ້ງເຕີມຕໍ່ມື້
Illustrative only. Include utilities, rent, supplies and service in costs. Simple payback assumes constant demand and excludes financing and tax.|Chỉ để minh họa. Tính cả điện nước, tiền thuê, vật tư và bảo trì. Thời gian hoàn vốn giả định nhu cầu ổn định, chưa tính lãi vay và thuế.|ឧទាហរណ៍ប៉ុណ្ណោះ។ រាប់បញ្ចូលថ្លៃទឹកភ្លើង ជួល សម្ភារៈ និងសេវា។ ការគណនាសន្មតថាតម្រូវការថេរ ហើយមិនរាប់បញ្ចូលការប្រាក់ និងពន្ធ។|ເປັນພຽງຕົວຢ່າງ. ລວມຄ່ານ້ຳ ໄຟ ເຊົ່າ ອຸປະກອນ ແລະ ບໍລິການ. ສົມມຸດວ່າຄວາມຕ້ອງການຄົງທີ່ ໂດຍບໍ່ລວມດອກເບ້ຍ ແລະ ພາສີ.
No payback|Không hoàn vốn|មិនអាចសងដើម|ບໍ່ຄືນທຶນ
Check your inputs.|Kiểm tra số liệu.|ពិនិត្យទិន្នន័យ។|ກວດຂໍ້ມູນ.
All caught up|Đã xem hết|បានពិនិត្យទាំងអស់|ກວດໝົດແລ້ວ
Due by today|Đến hạn hôm nay|ដល់កំណត់ថ្ងៃនេះ|ຄົບກຳນົດມື້ນີ້
Close lead|Đóng cơ hội|បិទឱកាសលក់|ປິດໂອກາດຂາຍ
Reason for loss|Lý do không mua|មូលហេតុដែលមិនទិញ|ເຫດຜົນທີ່ບໍ່ຊື້
Open follow-ups for this lead will close.|Các lịch theo dõi khách này sẽ đóng.|ការតាមដានអតិថិជននេះនឹងបញ្ចប់។|ການຕິດຕາມລູກຄ້ານີ້ຈະສິ້ນສຸດ.
Mark installed|Xác nhận đã lắp|បញ្ជាក់ថាដំឡើងរួច|ຢືນຢັນຕິດຕັ້ງແລ້ວ
Review site survey|Xem lại khảo sát|ពិនិត្យការស្ទង់ទីតាំង|ທົບທວນການສຳຫຼວດ
Quote history|Lịch sử báo giá|ប្រវត្តិសម្រង់តម្លៃ|ປະຫວັດໃບສະເໜີລາຄາ
Quote expired. Revise it before confirming.|Báo giá hết hạn. Vui lòng cập nhật trước khi xác nhận.|សម្រង់តម្លៃផុតកំណត់។ សូមកែសម្រួលមុនបញ្ជាក់។|ໃບສະເໜີລາຄາໝົດອາຍຸ. ກະລຸນາແກ້ໄຂກ່ອນຢືນຢັນ.
Prepare quote|Lập báo giá|រៀបចំសម្រង់តម្លៃ|ກຽມໃບສະເໜີລາຄາ
SAAT · Quotation|SAAT · Báo giá|SAAT · សម្រង់តម្លៃ|SAAT · ໃບສະເໜີລາຄາ
Demo|Minh họa|សាកល្បង|ທົດລອງ
Demonstration only. All prices are illustrative.|Tất cả giá chỉ để minh họa.|តម្លៃទាំងអស់ជាតម្លៃគំរូ។|ລາຄາທັງໝົດເປັນຕົວຢ່າງ.
Print / Save PDF|In / Lưu PDF|បោះពុម្ព / រក្សា PDF|ພິມ / ບັນທຶກ PDF
Handoff notes|Ghi chú bàn giao|កំណត់ត្រាប្រគល់ការងារ|ບັນທຶກສົ່ງມອບ
Reset demo?|Đặt lại dữ liệu mẫu?|កំណត់ទិន្នន័យគំរូឡើងវិញ?|ຕັ້ງຄ່າຂໍ້ມູນຕົວຢ່າງໃໝ່?
Reset sample data|Đặt lại dữ liệu mẫu|កំណត់ទិន្នន័យគំរូឡើងវិញ|ຕັ້ງຂໍ້ມູນຕົວຢ່າງໃໝ່
Cancelled|Đã hủy|បានបោះបង់|ຍົກເລີກແລ້ວ
Closed|Đã đóng|បានបិទ|ປິດແລ້ວ
Cancel request|Hủy yêu cầu|បោះបង់សំណើ|ຍົກເລີກຄຳຂໍ
SAAT Business · Owner preview|SAAT Business · Góc nhìn chủ máy|SAAT Business · មើលជាម្ចាស់|SAAT Business · ມຸມມອງເຈົ້າຂອງ
In person|Trực tiếp|ជួបផ្ទាល់|ພົບໂດຍກົງ
Records this interaction only. No call or message will be sent.|Chỉ lưu hoạt động. Không gọi hay gửi tin nhắn.|រក្សាទុកសកម្មភាពប៉ុណ្ណោះ។ មិនហៅ ឬផ្ញើសារទេ។|ບັນທຶກເທົ່ານັ້ນ. ບໍ່ໂທ ຫຼື ສົ່ງຂໍ້ຄວາມ.
Review a request or add a lead first.|Xem yêu cầu hoặc thêm khách trước.|សូមពិនិត្យសំណើ ឬបន្ថែមអតិថិជនជាមុន។|ກວດຄຳຂໍ ຫຼື ເພີ່ມລູກຄ້າກ່ອນ.
A first request assigns an agent after four seconds. The same agent handles every business for that owner in this country.|Sau 4 giây, một nhân viên sẽ được chỉ định cho tất cả cơ sở của chủ máy trong nước này.|ក្នុង ៤ វិនាទី ភ្នាក់ងារម្នាក់នឹងទទួលបន្ទុកអាជីវកម្មទាំងអស់របស់ម្ចាស់នេះក្នុងប្រទេសនេះ។|ຫຼັງ 4 ວິນາທີ ຕົວແທນຄົນດຽວຈະດູແລທຸກທຸລະກິດຂອງເຈົ້າຂອງໃນປະເທດນີ້.
This request was cancelled before assignment.|Yêu cầu đã hủy trước khi phân công.|សំណើត្រូវបានបោះបង់មុនពេលចាត់តាំង។|ຍົກເລີກຄຳຂໍກ່ອນມອບໝາຍແລ້ວ.
Estimates use a sample rate on confirmed order totals including delivery and discounts. Only authorized managers can set policy. Claims and actual payments are separate.|Tạm tính theo tỷ lệ mẫu trên đơn đã xác nhận, gồm phí giao hàng và giảm giá. Chỉ quản lý được ủy quyền mới đặt chính sách. Yêu cầu và thanh toán thực tế được xử lý riêng.|គណនាតាមអត្រាគំរូលើការបញ្ជាទិញដែលបានបញ្ជាក់ រួមថ្លៃដឹកនិងបញ្ចុះតម្លៃ។ មានតែអ្នកគ្រប់គ្រងដែលមានសិទ្ធិអាចកំណត់គោលការណ៍។ សំណើ និងការទូទាត់ពិតធ្វើដាច់ដោយឡែក។|ຄິດຈາກອັດຕາຕົວຢ່າງຂອງຍອດສັ່ງຊື້ທີ່ຢືນຢັນ ລວມຄ່າສົ່ງ ແລະ ສ່ວນຫຼຸດ. ຜູ້ຈັດການທີ່ມີສິດກຳນົດນະໂຍບາຍ. ການຂໍ ແລະ ຈ່າຍຈິງແຍກກັນ.
Keep at least one product.|Cần ít nhất một sản phẩm.|ត្រូវមានយ៉ាងហោចណាស់មួយផលិតផល។|ຕ້ອງມີຢ່າງໜ້ອຍໜຶ່ງສິນຄ້າ.
New request received|Có yêu cầu mới|បានទទួលសំណើថ្មី|ໄດ້ຮັບຄຳຂໍໃໝ່
Request reviewed|Đã xem yêu cầu|បានពិនិត្យសំណើ|ກວດຄຳຂໍແລ້ວ
Phone copied|Đã sao chép số|បានចម្លងលេខ|ສຳເນົາເບີແລ້ວ
Contact saved|Đã lưu liên hệ|បានរក្សាទុកទំនាក់ទំនង|ບັນທຶກການຕິດຕໍ່ແລ້ວ
Site survey saved|Đã lưu khảo sát|បានរក្សាទុកការស្ទង់ទីតាំង|ບັນທຶກການສຳຫຼວດແລ້ວ
Schedule saved|Đã lưu lịch|បានរក្សាទុកកាលវិភាគ|ບັນທຶກຕາຕະລາງແລ້ວ
Task completed|Đã hoàn thành|បានបញ្ចប់ការងារ|ວຽກສຳເລັດ
Installation booked|Đã đặt lịch lắp|បានកំណត់ថ្ងៃដំឡើង|ນັດຕິດຕັ້ງແລ້ວ
Pipeline updated|Đã cập nhật cơ hội|បានកែប្រែឱកាសលក់|ປັບປຸງໂອກາດຂາຍແລ້ວ
Sample data restored|Đã khôi phục dữ liệu mẫu|បានស្ដារទិន្នន័យគំរូ|ກູ້ຂໍ້ມູນຕົວຢ່າງແລ້ວ
Choose a future time in UTC+7.|Chọn thời điểm sắp tới theo UTC+7.|ជ្រើសពេលខាងមុខតាម UTC+7។|ເລືອກເວລາຕໍ່ໄປຕາມ UTC+7.
Another task is booked at this time.|Đã có lịch vào giờ này.|ពេលនេះមានការណាត់រួចហើយ។|ມີນັດໃນເວລານີ້ແລ້ວ.
Discount must be less than the equipment subtotal.|Giảm giá phải thấp hơn tổng tiền thiết bị.|ការបញ្ចុះតម្លៃត្រូវតិចជាងតម្លៃឧបករណ៍។|ສ່ວນຫຼຸດຕ້ອງນ້ອຍກວ່າລາຄາອຸປະກອນ.
Complete the required fields.|Điền đủ thông tin bắt buộc.|សូមបំពេញព័ត៌មានចាំបាច់។|ກະລຸນາຕື່ມຂໍ້ມູນທີ່ຈຳເປັນ.
Confirm the customer requested contact or choose In app.|Xác nhận khách yêu cầu liên hệ hoặc chọn Trong ứng dụng.|បញ្ជាក់ការស្នើទំនាក់ទំនង ឬជ្រើសក្នុងកម្មវិធី។|ຢືນຢັນການຂໍຕິດຕໍ່ ຫຼື ເລືອກໃນແອັບ.
Review the lead status and quote expiry.|Kiểm tra trạng thái khách và hạn báo giá.|ពិនិត្យស្ថានភាព និងសុពលភាពសម្រង់តម្លៃ។|ກວດສະຖານະ ແລະ ວັນໝົດອາຍຸໃບສະເໜີລາຄາ.`.split('\n').map(line=>line.split('|'))
export function dictionary(lang,k,m){
 if(lang==='en')return {}
 const i={vi:1,km:2,lo:3}[lang],dict=new Map(copy.map(line=>[line[0],line[i]||line[0]]))
 for(const [id,item] of Object.entries(products))dict.set(({wash:'Washing machine',ev:'EV charger'})[id]||item.name[0],item.name[productLanguage(lang)])
 dict.set('Hello, '+m.first+'!',({vi:'Xin chào, ',lo:'ສະບາຍດີ ',km:'សួស្តី '})[lang]+m.first+'!')
 const tr=(vi,km,lo)=>[vi,km,lo][i-1]
 const country=countryName(k,lang),cur=m.currency
 for(const [key,value] of [...dict]){
  if(key.endsWith('(VND)'))for(const code of ['LAK','USD','KHR'])dict.set(key.replace('VND',code),value.replace('VND',code))
 }
 dict.set('Reset '+m.country+' demo',dict.get('Reset sample data')+' · '+country)
 dict.set('This replaces all local '+m.country+' leads, quotes, settings and activities with fresh samples.',tr('Thay toàn bộ khách hàng, báo giá, cài đặt và hoạt động đã lưu bằng dữ liệu mẫu.','ទិន្នន័យគំរូនឹងជំនួសអតិថិជន សម្រង់តម្លៃ ការកំណត់ និងសកម្មភាពដែលបានរក្សាទុក។','ຂໍ້ມູນຕົວຢ່າງຈະແທນທີ່ລູກຄ້າ ໃບສະເໜີລາຄາ ການຕັ້ງຄ່າ ແລະ ກິດຈະກຳ.')+' · '+country)
 dict.set(m.country+' · Sample prices in '+cur,country+' · '+tr('Giá mẫu','តម្លៃគំរូ','ລາຄາຕົວຢ່າງ')+' · '+cur)
 dict.set('Illustrative '+cur+' prices. Saving creates a local quote without sending it to the customer.',cur+' · '+tr('Giá minh họa. Chỉ lưu trên thiết bị, không gửi cho khách.','តម្លៃគំរូ។ រក្សាទុកលើឧបករណ៍ ដោយមិនផ្ញើទៅអតិថិជន។','ລາຄາຕົວຢ່າງ. ບັນທຶກໃນອຸປະກອນ ບໍ່ສົ່ງໃຫ້ລູກຄ້າ.'))
 dict.set('Per machine · '+(k==='KH'?'KHR sales, USD results · 4,000 KHR/USD':cur)+' · 30 days',tr('Mỗi máy · 30 ngày','ក្នុងមួយម៉ាស៊ីន · ៣០ ថ្ងៃ','ຕໍ່ເຄື່ອງ · 30 ມື້')+' · '+(k==='KH'?'ការលក់ជា KHR លទ្ធផលជា USD · 4,000 KHR/USD':cur))
 dict.set('Demo inbox · '+m.country,dict.get('Inbox')+' · '+country)
 dict.set('My sales agent · '+m.country,tr('Nhân viên của tôi','ភ្នាក់ងាររបស់ខ្ញុំ','ຕົວແທນຂອງຂ້ອຍ')+' · '+country)
 dict.set('Choose a sample consultation to see its owner’s view, or submit a new one to '+m.agent+'.',tr('Xem yêu cầu mẫu của chủ máy hoặc gửi yêu cầu mới cho','មើលសំណើគំរូរបស់ម្ចាស់ ឬផ្ញើសំណើថ្មីទៅ','ເບິ່ງຄຳຂໍຕົວຢ່າງຂອງເຈົ້າຂອງ ຫຼື ສົ່ງຄຳຂໍໃໝ່ໃຫ້')+' '+m.agent+'.')
 dict.set('Finding your personal agent in '+m.country+'…',tr('Đang tìm nhân viên','កំពុងស្វែងរកភ្នាក់ងារ','ກຳລັງຊອກຫາຕົວແທນ')+' · '+country+'…')
 dict.set('Total · '+cur,tr('Tổng','សរុប','ລວມ')+' · '+cur)
 dict.set('Prepared by '+m.agent+' · '+m.country,tr('Người lập','រៀបចំដោយ','ຈັດກຽມໂດຍ')+' '+m.agent+' · '+country)
 dict.set('· Demo','· '+dict.get('Demo'))
 return Object.fromEntries(dict)
}
