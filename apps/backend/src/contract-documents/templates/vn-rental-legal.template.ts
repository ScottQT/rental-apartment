/** Mẫu hợp đồng thuê nhà — cấu trúc tham khảo pháp luật VN, dùng trong TipTap (HTML). */

export const VN_RENTAL_LEGAL_TEMPLATE_NAME = "Hợp đồng thuê nhà (Việt Nam – pháp lý)";

export const VN_RENTAL_LEGAL_TEMPLATE_HTML = `<h1>HỢP ĐỒNG THUÊ NHÀ</h1>
<p>Hôm nay, các bên dưới đây cùng thỏa thuận ký kết bản hợp đồng thuê nhà (sau đây gọi là <strong>« Hợp đồng »</strong>) với các điều khoản sau, trên tinh thần tự nguyện, bình đẳng và tuân thủ pháp luật Việt Nam.</p>

<h2>THÔNG TIN CÁC BÊN</h2>

<h3>BÊN CHO THUÊ (BÊN A)</h3>
<ul>
<li>Họ và tên: <strong>{{landlord_name}}</strong></li>
<li>Địa chỉ thường trú/tạm trú: (ghi rõ theo CCCD nếu có)</li>
<li>Điện thoại / email: (theo hồ sơ đăng ký)</li>
</ul>

<h3>BÊN THUÊ (BÊN B)</h3>
<ul>
<li>Họ và tên: <strong>{{tenant_name}}</strong></li>
<li>Số CCCD/CMND: <strong>{{tenant_id_number}}</strong></li>
<li>Địa chỉ liên hệ: (ghi rõ)</li>
</ul>

<h2>ĐIỀU KHOẢN HỢP ĐỒNG</h2>

<h3>Điều 1. Đối tượng hợp đồng</h3>
<p>Bên A đồng ý cho Bên B thuê và Bên B đồng ý thuê phần nhà sau đây để sử dụng làm nơi ở / mục đích đã thỏa thuận:</p>
<ul>
<li><strong>Địa chỉ thuê:</strong> {{room_address}}</li>
<li><strong>Phòng / bộ phận cho thuê:</strong> {{room_name}}</li>
<li>Hiện trạng giao nhận: (mô tả ngắn gọn, có thể kèm biên bản bàn giao).</li>
</ul>

<h3>Điều 2. Thời hạn thuê</h3>
<ul>
<li>Thời hạn thuê: từ ngày <strong>{{start_date}}</strong> đến hết ngày <strong>{{end_date}}</strong>.</li>
<li>Hết thời hạn, nếu hai bên không ký phụ lục gia hạn, Hợp đồng chấm dứt theo quy định tại Điều 7.</li>
</ul>

<h3>Điều 3. Giá thuê và tiền đặt cọc</h3>
<ul>
<li>Giá thuê: <strong>{{price}}</strong> VNĐ/tháng (đã gồm / chưa gồm thuế, phí — ghi rõ theo thỏa thuận).</li>
<li>Tiền đặt cọc bảo đảm thực hiện Hợp đồng: <strong>{{deposit}}</strong> VNĐ.</li>
<li>Cọc không được tính lãi; được hoàn trừ theo Điều 8 khi chấm dứt Hợp đồng.</li>
</ul>

<h3>Điều 4. Phương thức và thời hạn thanh toán</h3>
<ul>
<li>Bên B thanh toán tiền thuê <strong>trước ngày {{rent_due_day}}</strong> hàng tháng (hoặc theo chu kỳ hai bên thỏa thuận).</li>
<li>Hình thức thanh toán: tiền mặt / chuyển khoản (ghi rõ số tài khoản, nội dung chuyển khoản).</li>
<li>Quá hạn thanh toán, Bên A có quyền nhắc nhở; sau thời gian hợp lý mà Bên B vẫn không thanh toán, Bên A có quyền xử lý theo pháp luật và Hợp đồng.</li>
</ul>

<h3>Điều 5. Quyền và nghĩa vụ của Bên A</h3>
<ul>
<li>Đảm bảo Bên B được quyền sử dụng phần nhà cho thuê theo đúng Hợp đồng và pháp luật.</li>
<li>Bảo trì phần kết cấu chính, hệ thống dùng chung (nếu có) theo thỏa thuận hoặc tập quán địa phương.</li>
<li>Tôn trọng quyền riêng tư hợp pháp của Bên B trong thời gian thuê.</li>
<li>Không đơn phương vào phòng ở của Bên B trái pháp luật.</li>
</ul>

<h3>Điều 6. Quyền và nghĩa vụ của Bên B</h3>
<ul>
<li>Sử dụng phần nhà đúng mục đích đã thỏa thuận; không gây ảnh hưởng xấu tới kết cấu, an toàn chung.</li>
<li>Thanh toán đầy đủ, đúng hạn tiền thuê, điện, nước, phí dịch vụ (nếu có) theo chỉ số công tơ / quy định.</li>
<li>Giữ gìn vệ sinh, trật tự; chấp hành nội quy chung của khu nhà (nếu có).</li>
<li>Không chuyển nhượng, cho thuê lại trái với thỏa thuận hoặc trái pháp luật.</li>
</ul>

<h3>Điều 7. Chấm dứt hợp đồng</h3>
<p>Hợp đồng chấm dứt trong các trường hợp sau:</p>
<ul>
<li>Hết thời hạn thuê và không gia hạn;</li>
<li>Hai bên thỏa thuận chấm dứt bằng văn bản;</li>
<li>Một bên vi phạm nghiêm trọng nghĩa vụ và không khắc phục trong thời hạn hợp lý sau khi được nhắc bằng văn bản (trừ trường hợp pháp luật có quy định khác);</li>
<li>Các trường hợp khác theo quy định của pháp luật Việt Nam.</li>
</ul>

<h3>Điều 8. Xử lý tiền đặt cọc</h3>
<ul>
<li>Khi chấm dứt Hợp đồng mà Bên B đã thực hiện đầy đủ nghĩa vụ, không còn nợ tiền thuê và phí liên quan, Bên A hoàn trả cọc cho Bên B trong thời hạn hai bên thỏa thuận.</li>
<li>Nếu Bên B gây thiệt hại hoặc còn nợ theo Hợp đồng, Bên A được khấu trừ hợp lý vào tiền cọc; phần còn lại (nếu có) được hoàn trả.</li>
</ul>

<h3>Điều 9. Giải quyết tranh chấp</h3>
<p>Mọi tranh chấp phát sinh từ Hợp đồng, hai bên ưu tiên giải quyết bằng thương lượng, hòa giải. Nếu không đạt, tranh chấp được đưa ra Tòa án có thẩm quyền tại Việt Nam để giải quyết theo pháp luật.</p>

<h3>Điều 10. Điều khoản chung</h3>
<ul>
<li>Hợp đồng có hiệu lực kể từ ngày ký và được lập thành … bản có giá trị pháp lý như nhau, mỗi bên giữ … bản.</li>
<li>Phụ lục Hợp đồng (nếu có) là bộ phận không tách rời của Hợp đồng.</li>
<li>Hai bên cam kết thực hiện đúng các điều khoản đã thỏa thuận.</li>
</ul>

<h2>CHỖ KÝ TÊN</h2>
<p><em>(Ký, ghi rõ họ tên; có thể kèm dấu vân tay hoặc chứng thực theo quy định.)</em></p>
<p><strong>BÊN A (Bên cho thuê)</strong></p>
<p>Họ và tên: ………………………………</p>
<p>Ký tên: ………………………………</p>
<p><br /></p>
<p><strong>BÊN B (Bên thuê)</strong></p>
<p>Họ và tên: ………………………………</p>
<p>Ký tên: ………………………………</p>`;
