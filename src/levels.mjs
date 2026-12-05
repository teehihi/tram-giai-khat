export const INGREDIENTS=['Chanh','Đá viên','Dâu tây','Xoài','Khoai môn','Sữa đặc'];
export const SHIFTS=[
  {name:'Đá chanh',time:'07:00',scene:'Mở quầy',seed:33,opening:[21,28],limit:12,goals:{0:6,1:6},glass:'lime',tip:'Đổi chỗ hai ô cạnh nhau để ghép ít nhất 3 nguyên liệu cùng loại.'},
  {name:'Dâu sữa đá',time:'09:30',scene:'Nắng lên',seed:184,previousSeed:181,opening:[40,47],limit:14,goals:{2:9,5:6},glass:'berry',tip:'Ghép 4 thẳng hàng để làm Ống hút. Ghép lại Ống hút để gom cả hàng hoặc cột.'},
  {name:'Sinh tố xoài',time:'11:45',scene:'Đứng bóng',seed:331,starter:{pos:18,special:'shaker'},opening:[4,11],limit:15,goals:{3:10,5:7,1:4},glass:'mango',tip:'Đổi Ống hút với Bình lắc kế bên để thu nguyên liệu trong 3 hàng và 3 cột.'},
  {name:'Khoai môn sữa',time:'14:00',scene:'Xế chiều',seed:482,opening:[23,30],limit:16,goals:{4:12,5:9,1:5},glass:'taro',tip:'Ghép 5 thẳng hàng để làm Si-rô. Đổi Si-rô với ô bên cạnh để gom hết loại đó.'},
  {name:'Dâu xoài dầm',time:'16:30',scene:'Tan trường',seed:632,opening:[2,9],limit:17,goals:{2:11,3:11,5:7},glass:'sunset',tip:'Ghép thành chữ T hoặc L để làm Bình lắc. Ghép Bình lắc để gom vùng 3 × 3.'},
  {name:'Trái cây tô',time:'18:15',scene:'Lên đèn',seed:776,opening:[30,37],limit:18,goals:{0:9,2:10,3:10,5:8},glass:'mixed',tip:'Ô đặc biệt có thể kích hoạt lẫn nhau. Nhìn đơn pha và ưu tiên nguyên liệu còn thiếu.'}
];

export function starThresholds(level){
  return [0,Math.ceil(level.limit/4),Math.ceil(level.limit/2)];
}
export function earnedStars(level,remaining){
  if(!Number.isInteger(remaining)||remaining<0)return 0;
  return starThresholds(level).filter(min=>remaining>=min).length;
}
export const LESSONS=[
  [{pair:[21,28],title:'Ghép đầu tiên',text:'Đưa lát chanh xuống để xếp 3 lát liền nhau.'}],
  [{pair:[40,47],title:'Làm Ống hút',text:'Đổi hai ô theo mũi tên để ghép 4 và làm Ống hút.'}],
  [{pair:[4,11],title:'Chuẩn bị pha đôi',text:'Bình lắc đã sẵn. Ghép 4 để làm Ống hút bên cạnh.'},
   {pair:[11,18],title:'Ống hút × Bình lắc',text:'Đổi hai dụng cụ: gom 3 hàng và 3 cột qua ô đầu.'}],
  [{pair:[23,30],title:'Làm Si-rô',text:'Ghép 5 thẳng hàng. Si-rô thu cả loại nguyên liệu bạn chọn.'}],
  [{pair:[2,9],title:'Làm Bình lắc',text:'Nối chữ T hoặc L. Bình lắc gom vùng 3 × 3 khi ghép lại.'}],
  [{pair:[30,37],title:'Pha chuỗi',text:'Theo mũi tên để tạo dụng cụ và thêm một chuỗi ghép.'}]
];
