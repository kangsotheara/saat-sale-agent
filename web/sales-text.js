const lines=`
social|Social inbox|Tin nhắn bán hàng|ប្រអប់សារលក់|ກ່ອງຂໍ້ຄວາມການຂາຍ
owner|Owner requests|Yêu cầu chủ máy|សំណើម្ចាស់ម៉ាស៊ីន|ຄຳຂໍເຈົ້າຂອງ
chats|Messages|Tin nhắn|សារ|ຂໍ້ຄວາມ
needs|Needs reply|Chờ trả lời|រង់ចាំចម្លើយ|ລໍຖ້າຕອບ
answered|Replied|Đã trả lời|បានឆ្លើយ|ຕອບແລ້ວ
all|All|Tất cả|ទាំងអស់|ທັງໝົດ
add|Log message|Ghi tin nhắn|កត់ត្រាសារ|ບັນທຶກຂໍ້ຄວາມ
incoming|Customer message|Tin nhắn của khách|សារអតិថិជន|ຂໍ້ຄວາມລູກຄ້າ
reply|Reply|Trả lời|ឆ្លើយតប|ຕອບກັບ
find|Search name, handle or campaign|Tìm tên, tài khoản hoặc chiến dịch|ស្វែងរកឈ្មោះ គណនី ឬយុទ្ធនាការ|ຄົ້ນຫາຊື່ ບັນຊີ ຫຼື ແຄມເປນ
none|No conversations match.|Không có cuộc trò chuyện phù hợp.|មិនមានការសន្ទនាត្រូវគ្នា។|ບໍ່ພົບການສົນທະນາ.
first|Oldest unanswered first|Ưu tiên tin chờ lâu nhất|សាររង់ចាំយូរបំផុតមុន|ຂໍ້ຄວາມທີ່ລໍດົນສຸດກ່ອນ
source|Lead source|Nguồn khách|ប្រភពអតិថិជន|ແຫຼ່ງລູກຄ້າ
campaign|Campaign|Chiến dịch|យុទ្ធនាការ|ແຄມເປນ
direct|Direct|Trực tiếp|ផ្ទាល់|ໂດຍກົງ
handle|Account or phone|Tài khoản hoặc số điện thoại|គណនី ឬលេខទូរសព្ទ|ບັນຊີ ຫຼື ເບີໂທ
save|Save|Lưu|រក្សាទុក|ບັນທຶກ
new|New customer|Khách mới|អតិថិជនថ្មី|ລູກຄ້າໃໝ່
existing|Existing customer|Khách đã lưu|អតិថិជនចាស់|ລູກຄ້າເກົ່າ
duplicate|That account has a customer record.|Tài khoản đã có hồ sơ khách hàng.|គណនីនេះមានប្រវត្តិអតិថិជនរួចហើយ។|ບັນຊີນີ້ມີຂໍ້ມູນລູກຄ້າແລ້ວ.
record|Customer record|Hồ sơ khách|ប្រវត្តិអតិថិជន|ຂໍ້ມູນລູກຄ້າ
edit|Edit details|Sửa thông tin|កែព័ត៌មាន|ແກ້ໄຂຂໍ້ມູນ
notes|Private sales notes|Ghi chú nội bộ|កំណត់ត្រាផ្ទៃក្នុង|ບັນທຶກພາຍໃນ
interest|Product interest|Sản phẩm quan tâm|ផលិតផលចាប់អារម្មណ៍|ສິນຄ້າທີ່ສົນໃຈ
channel|Channel|Kênh|មធ្យោបាយ|ຊ່ອງທາງ
customer|Customer|Khách hàng|អតិថិជន|ລູກຄ້າ
assign|Assigned to|Phụ trách|ភ្នាក់ងារ|ຜູ້ຮັບຜິດຊອບ
follow|Follow up|Hẹn lại|តាមដាន|ຕິດຕາມ
quote|Quote|Báo giá|សម្រង់តម្លៃ|ໃບສະເໜີລາຄາ
suggest|Suggested reply|Gợi ý trả lời|ចម្លើយណែនាំ|ຄຳຕອບແນະນຳ
use|Use reply|Dùng gợi ý|ប្រើចម្លើយ|ໃຊ້ຄຳຕອບ
write|Write a reply…|Viết phản hồi…|សរសេរចម្លើយ…|ຂຽນຄຳຕອບ…
copy|Copy|Sao chép|ចម្លង|ສຳເນົາ
copied|Copied|Đã sao chép|បានចម្លង|ສຳເນົາແລ້ວ
send|Send demo|Gửi thử|ផ្ញើសាកល្បង|ສົ່ງທົດລອງ
demo|Demo only. Copy to reply in the platform. No messages are sent.|Bản thử nghiệm. Sao chép để trả lời trên nền tảng. Không gửi tin thật.|សាកល្បងប៉ុណ្ណោះ។ ចម្លងដើម្បីឆ្លើយក្នុងកម្មវិធី។ មិនផ្ញើសារពិតទេ។|ທົດລອງເທົ່ານັ້ນ. ສຳເນົາໄປຕອບໃນແອັບ. ບໍ່ສົ່ງຂໍ້ຄວາມຈິງ.
askPrice|How much is a water vending machine with installation?|Máy bán nước kèm lắp đặt giá bao nhiêu?|ម៉ាស៊ីនលក់ទឹករួមទាំងដំឡើង តម្លៃប៉ុន្មាន?|ຕູ້ຂາຍນ້ຳພ້ອມຕິດຕັ້ງລາຄາເທົ່າໃດ?
askSite|Would an ice machine fit outside my shop?|Máy bán đá có đặt được trước cửa hàng không?|តើអាចដាក់ម៉ាស៊ីនលក់ទឹកកកមុខហាងបានទេ?|ຕັ້ງຕູ້ນ້ຳກ້ອນໜ້າຮ້ານໄດ້ບໍ?
switch|Can we continue on {channel}?|Mình trao đổi tiếp qua {channel} nhé?|យើងអាចបន្តតាម {channel} បានទេ?|ລົມຕໍ່ທາງ {channel} ໄດ້ບໍ?
askVisit|Can you visit our apartment building this week?|Tuần này bạn có thể đến khảo sát chung cư không?|អាចមកមើលអគារយើងសប្ដាហ៍នេះបានទេ?|ອາທິດນີ້ມາສຳຫຼວດອາຄານໄດ້ບໍ?
askCoffee|We need coffee for a small office. Can you help?|Văn phòng nhỏ cần máy cà phê. Bạn tư vấn nhé?|ការិយាល័យតូចត្រូវការម៉ាស៊ីនកាហ្វេ។ អាចណែនាំទេ?|ຫ້ອງການນ້ອຍຕ້ອງການຕູ້ກາເຟ. ແນະນຳໄດ້ບໍ?
coffeeReply|Of course. About how many cups a day do you expect?|Dạ được. Mỗi ngày mình cần khoảng bao nhiêu ly ạ?|បាន។ រំពឹងលក់ប៉ុន្មានកែវក្នុងមួយថ្ងៃ?|ໄດ້. ຄາດວ່າຈະໃຊ້ຈັກຈອກຕໍ່ມື້?
price|The sample price for {product} is {price}. May I confirm the site and quantity before quoting delivery and setup?|Giá tham khảo của {product} là {price}. Anh/chị cho em xin địa điểm và số lượng để báo phí giao và lắp đặt nhé?|តម្លៃគំរូសម្រាប់ {product} គឺ {price}។ សុំទីតាំង និងចំនួន ដើម្បីគណនាថ្លៃដឹកនិងដំឡើងបានទេ?|ລາຄາຕົວຢ່າງ {product} ແມ່ນ {price}. ຂໍສະຖານທີ່ ແລະ ຈຳນວນ ເພື່ອຄິດຄ່າສົ່ງ ແລະ ຕິດຕັ້ງໄດ້ບໍ?
site|Could you share a photo and measurements of the space for {product}? We can check the site requirements together.|Anh/chị gửi ảnh và kích thước chỗ đặt {product} để bên em kiểm tra điều kiện lắp đặt nhé?|សុំរូបថត និងទំហំកន្លែងដាក់ {product} ដើម្បីពិនិត្យតម្រូវការដំឡើងបានទេ?|ຂໍຮູບ ແລະ ຂະໜາດພື້ນທີ່ສຳລັບ {product} ເພື່ອກວດການຕິດຕັ້ງໄດ້ບໍ?
visit|Which day and time work for a visit? I’ll check availability before confirming.|Anh/chị tiện khảo sát ngày nào, lúc mấy giờ? Em sẽ kiểm tra lịch rồi xác nhận.|តើថ្ងៃនិងម៉ោងណាដែលងាយស្រួលចុះមើល? ខ្ញុំនឹងពិនិត្យកាលវិភាគសិន។|ສະດວກໃຫ້ໄປສຳຫຼວດມື້ໃດ ເວລາໃດ? ຂ້ອຍຈະກວດຕາຕະລາງກ່ອນຢືນຢັນ.
check|Thanks for your message. What would you like to know about {product}?|Cảm ơn anh/chị. Mình muốn tìm hiểu thêm điều gì về {product} ạ?|អរគុណសម្រាប់សារ។ តើអ្នកចង់ដឹងអ្វីអំពី {product}?|ຂອບໃຈສຳລັບຂໍ້ຄວາມ. ຢາກຮູ້ຫຍັງກ່ຽວກັບ {product}?
quoted|Do you have any questions about quote {id} for {price}?|Anh/chị cần em giải thích thêm về báo giá {id} trị giá {price} không ạ?|តើមានសំណួរអំពីសម្រង់តម្លៃ {id} ចំនួន {price} ទេ?|ມີຄຳຖາມກ່ຽວກັບໃບສະເໜີລາຄາ {id} ມູນຄ່າ {price} ບໍ?
weekly|Weekly commission|Hoa hồng tuần|កម្រៃប្រចាំសប្តាហ៍|ຄ່ານາຍໜ້າປະຈຳອາທິດ
center|Commission center|Trung tâm hoa hồng|មជ្ឈមណ្ឌលកម្រៃជើងសារ|ສູນຄ່ານາຍໜ້າ
thisWeek|This week|Tuần này|សប្តាហ៍នេះ|ອາທິດນີ້
paid|Paid · demo|Đã chuyển · mẫu|បានផ្ទេរ · គំរូ|ໂອນແລ້ວ · ຕົວຢ່າງ
review|Pending review|Chờ duyệt|រង់ចាំពិនិត្យ|ລໍຖ້າກວດ
next|Planned transfer|Dự kiến chuyển|គ្រោងផ្ទេរ|ວັນໂອນທີ່ວາງໄວ້
history|Weekly statements|Báo cáo tuần|របាយការណ៍ប្រចាំសប្តាហ៍|ລາຍງານປະຈຳອາທິດ
transferred|Transferred|Đã chuyển|បានផ្ទេរ|ໂອນແລ້ວ
commission|Commission|Hoa hồng|កម្រៃជើងសារ|ຄ່ານາຍໜ້າ
order|Order total|Tổng đơn hàng|តម្លៃបញ្ជាទិញ|ຍອດສັ່ງຊື້
orders|Orders|Đơn hàng|ការបញ្ជាទិញ|ຄຳສັ່ງຊື້
empty|No confirmed orders this week.|Chưa có đơn xác nhận tuần này.|មិនមានការបញ្ជាទិញសប្តាហ៍នេះ។|ບໍ່ມີຄຳສັ່ງຊື້ອາທິດນີ້.
export|Download CSV|Tải CSV|ទាញយក CSV|ດາວໂຫຼດ CSV
policy|Demo · {rate}% of confirmed orders including delivery and discounts. Monday–Sunday, UTC+7. Monday transfers require finance approval. No money moves.|Bản mẫu · {rate}% tổng đơn đã xác nhận gồm giao hàng và giảm giá. Thứ Hai đến Chủ nhật, UTC+7. Chuyển vào thứ Hai sau khi kế toán duyệt. Không chuyển tiền thật.|គំរូ · {rate}% លើការបញ្ជាទិញដែលបានបញ្ជាក់ រួមថ្លៃដឹកនិងបញ្ចុះតម្លៃ។ ចន្ទដល់អាទិត្យ UTC+7។ ផ្ទេរថ្ងៃចន្ទក្រោយហិរញ្ញវត្ថុអនុម័ត។ គ្មានការផ្ទេរពិតទេ។|ຕົວຢ່າງ · {rate}% ຂອງຍອດຢືນຢັນ ລວມຄ່າສົ່ງ ແລະ ສ່ວນຫຼຸດ. ຈັນເຖິງອາທິດ UTC+7. ໂອນວັນຈັນຫຼັງຝ່າຍການເງິນອະນຸມັດ. ບໍ່ໂອນເງິນຈິງ.
`.trim().split('\n').map(row=>row.split('|'))
export const texts=Object.fromEntries(lines.map(([key,...values])=>[key,values]))
export const translate=(lang,key,vars={})=>texts[key][{en:0,vi:1,km:2,lo:3}[lang]].replace(/\{(\w+)\}/g,(_,name)=>vars[name]??'')

