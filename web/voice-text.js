const labels=`
voice|Voice message|Tin nhắn thoại|សារសំឡេង|ຂໍ້ຄວາມສຽງ
record|Record voice|Ghi âm|ថតសំឡេង|ອັດສຽງ
attach|Add audio|Thêm âm thanh|បន្ថែមសំឡេង|ເພີ່ມສຽງ
upload|Choose audio file|Chọn tệp âm thanh|ជ្រើសឯកសារសំឡេង|ເລືອກໄຟລ໌ສຽງ
try|Try sample in English|Thử mẫu tiếng Anh|សាកសំឡេងគំរូជាអង់គ្លេស|ລອງສຽງຕົວຢ່າງພາສາອັງກິດ
sample|English sample|Mẫu tiếng Anh|គំរូអង់គ្លេស|ຕົວຢ່າງອັງກິດ
play|Play|Phát|ចាក់|ຫຼິ້ນ
pause|Pause|Tạm dừng|ផ្អាក|ຢຸດຊົ່ວຄາວ
seek|Playback position|Vị trí phát|ទីតាំងចាក់|ຕຳແໜ່ງຫຼິ້ນ
speed|Playback speed|Tốc độ phát|ល្បឿនចាក់|ຄວາມໄວ
recording|Recording|Đang ghi âm|កំពុងថត|ກຳລັງອັດສຽງ
stop|Stop and review|Dừng và nghe lại|ឈប់ និងស្តាប់ឡើងវិញ|ຢຸດ ແລະ ຟັງຄືນ
cancel|Cancel|Hủy|បោះបង់|ຍົກເລີກ
discard|Discard|Bỏ bản ghi|លុបសំឡេង|ລຶບສຽງ
use|Attach recording|Đính kèm bản ghi|ភ្ជាប់សំឡេង|ແນບສຽງ
send|Send demo|Gửi thử|ផ្ញើសាកល្បង|ສົ່ງທົດລອງ
wait|Waiting for microphone…|Đang chờ micrô…|រង់ចាំមីក្រូហ្វូន…|ລໍຖ້າໄມ…
prepare|Preparing audio…|Đang xử lý âm thanh…|កំពុងរៀបចំសំឡេង…|ກຳລັງກຽມສຽງ…
error|Microphone unavailable. Allow microphone access or choose an audio file.|Không dùng được micrô. Hãy cấp quyền hoặc chọn tệp âm thanh.|មិនអាចប្រើមីក្រូហ្វូន។ សូមអនុញ្ញាត ឬជ្រើសឯកសារសំឡេង។|ໃຊ້ໄມບໍ່ໄດ້. ອະນຸຍາດໃຊ້ໄມ ຫຼື ເລືອກໄຟລ໌ສຽງ.
invalid|Choose playable audio up to 2 minutes and 10 MB.|Chọn âm thanh phát được, tối đa 2 phút và 10 MB.|ជ្រើសសំឡេងដែលអាចចាក់បាន រហូតដល់ ២ នាទី និង ១០ MB។|ເລືອກສຽງທີ່ຫຼິ້ນໄດ້ ບໍ່ເກີນ 2 ນາທີ ແລະ 10 MB.
missing|Audio unavailable on this device.|Không có âm thanh trên thiết bị này.|មិនមានសំឡេងលើឧបករណ៍នេះ។|ບໍ່ມີສຽງໃນອຸປະກອນນີ້.
storage|Could not save audio. Check browser storage.|Không lưu được âm thanh. Kiểm tra bộ nhớ trình duyệt.|មិនអាចរក្សាទុកសំឡេង។ សូមពិនិត្យកន្លែងផ្ទុក។|ບັນທຶກສຽງບໍ່ໄດ້. ກວດພື້ນທີ່ເກັບຂໍ້ມູນ.
local|Demo only. Audio stays in this browser. Nothing is sent.|Bản thử nghiệm. Âm thanh chỉ lưu trên trình duyệt này, không gửi đi.|សាកល្បង។ សំឡេងទុកតែក្នុងកម្មវិធីរុករកនេះ មិនផ្ញើចេញទេ។|ທົດລອງ. ສຽງເກັບໃນບຣາວເຊີນີ້ ບໍ່ສົ່ງອອກ.
caption|Add a note (optional)|Thêm ghi chú (không bắt buộc)|បន្ថែមចំណាំ (ស្រេចចិត្ត)|ເພີ່ມໝາຍເຫດ (ບໍ່ບັງຄັບ)
transcript|Transcript|Nội dung ghi âm|អត្ថបទសំឡេង|ຂໍ້ຄວາມຈາກສຽງ
sampleReply|Thank you for your message. Can you share your location so I can check with our team?|Cảm ơn anh/chị đã nhắn tin. Anh/chị cho em xin địa điểm để em kiểm tra với đội ngũ nhé?|អរគុណសម្រាប់សារ។ សុំទីតាំងដើម្បីឱ្យខ្ញុំពិនិត្យជាមួយក្រុមការងារបានទេ?|ຂອບໃຈສຳລັບຂໍ້ຄວາມ. ຂໍສະຖານທີ່ເພື່ອກວດກັບທີມໄດ້ບໍ?
`.trim().split('\n').map(x=>x.split('|'))
export const words=Object.fromEntries(labels.map(([id,...line])=>[id,line]))
export const voiceLabels=lang=>id=>words[id][{en:0,vi:1,km:2,lo:3}[lang]]
