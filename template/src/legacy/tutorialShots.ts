import type {BgKind, Pose, Who} from './paper';

export type PersonSpec = {who: Who; pose?: Pose; x: number; y: number; s?: number; flip?: boolean; mood?: 'smile' | 'happy' | 'think'};
export type Title = {label: string; l1: string; l2: string; desc: string};
export type Shot = {
  sc: number; t0: number; t1: number; bg: BgKind; people?: PersonSpec[]; sheets?: boolean;
  img?: {src: string; w: number; h: number}; title?: Title; cam?: 'inL' | 'inR' | 'out' | 'inU';
};
export type ChipItem = {text: string; at: number; color: string; num?: string};
export type Overlay =
  | {kind: 'chips'; sc: number; t0: number; t1: number; items: ChipItem[]; big?: boolean; head?: string}
  | {kind: 'notes'; sc: number; t0: number; t1: number; items: {text: string; at: number; color: string; num?: string; sub?: string}[]}
  | {kind: 'quote'; sc: number; t0: number; t1: number};

const T = (id: number): Title => ({
  1: {label: 'CHO GIÁO VIÊN', l1: 'BÍ QUYẾT VIẾT CÂU LỆNH', l2: '(PROMPT) HIỆU QUẢ', desc: 'Cách diễn đạt để công cụ AI hiểu đúng ý thầy cô'},
  2: {label: 'CÔNG THỨC', l1: 'CÔNG THỨC 3 BƯỚC', l2: 'VIẾT PROMPT ĐƠN GIẢN', desc: 'Môn học và lớp – Yêu cầu cụ thể – Phong cách mong muốn'},
  3: {label: 'VÍ DỤ 1', l1: 'SOẠN TRẮC NGHIỆM', l2: 'VỚI QUIZIZZ AI', desc: 'Nhập câu lệnh rõ ràng, nhận bộ câu hỏi sát nội dung'},
  4: {label: 'VÍ DỤ 2', l1: 'TẠO TRÒ CHƠI', l2: 'TƯƠNG TÁC BLOOKET', desc: 'Câu hỏi ngắn, đáp án gọn để cả lớp cùng thi đua'},
  5: {label: 'VÍ DỤ 3', l1: 'XÂY DỰNG THƯƠNG HIỆU', l2: 'CÁ NHÂN SỐ', desc: 'Giới thiệu bản thân chuyên nghiệp, chuẩn mực sư phạm'},
  6: {label: 'VÍ DỤ 4', l1: 'TẠO VIDEO BÀI GIẢNG', l2: 'VỚI FLIKI AI', desc: 'Mô tả ý tưởng ngắn gọn để có video bài giảng'},
  7: {label: 'LƯU Ý', l1: 'LƯU Ý QUAN TRỌNG', l2: 'KHI SỬ DỤNG AI', desc: 'Viết tự nhiên – đọc lại cẩn thận'},
  8: {label: 'KẾT THÚC', l1: 'CHÚC QUÝ THẦY CÔ', l2: 'THỰC HÀNH THÀNH CÔNG!', desc: 'Cảm ơn quý thầy cô đã theo dõi'},
}[id]!);

const TE = (o: Partial<PersonSpec> = {}): PersonSpec => ({who: 'teacher', x: 470, y: 930, s: 1.45, ...o});
const CLOSE = (who: Who, o: Partial<PersonSpec> = {}): PersonSpec => ({who, x: 540, y: 1250, s: 2.3, mood: 'smile', ...o});
const CORK_T = (pose: Pose): PersonSpec => ({who: 'teacher', pose, x: 320, y: 1130, s: 1.35});
const DESK_T = (pose: Pose = 'write'): PersonSpec => ({who: 'teacher', pose, x: 520, y: 890, s: 1.5});

export const SHOTS: Shot[] = [
  // ---- Cảnh 1
  {sc: 1, t0: 0, t1: 2.3, bg: 'class', people: [TE({pose: 'wave', mood: 'happy'})], title: T(1), cam: 'inL'},
  {sc: 1, t0: 2.3, t1: 5.3, bg: 'shelf', people: [CLOSE('teacher')], cam: 'inR'},
  {sc: 1, t0: 5.3, t1: 8.9, bg: 'class', people: [TE({pose: 'chin', mood: 'think'}), {who: 'boy', x: 1300, y: 940, s: 1.25, flip: true, mood: 'think'}], cam: 'inL'},
  {sc: 1, t0: 8.9, t1: 11.0, bg: 'cork', sheets: true, people: [CORK_T('paste')], cam: 'inR'},
  {sc: 1, t0: 11.0, t1: 99, bg: 'desk', people: [DESK_T('write')], cam: 'inL'},
  // ---- Cảnh 2
  {sc: 2, t0: 0, t1: 3.0, bg: 'class', people: [TE({pose: 'wave', mood: 'happy'})], title: T(2), cam: 'inR'},
  {sc: 2, t0: 3.0, t1: 5.0, bg: 'cork', people: [CORK_T('point')], cam: 'inL'},
  {sc: 2, t0: 5.0, t1: 6.6, bg: 'cork', people: [CORK_T('point')], cam: 'inR'},
  {sc: 2, t0: 6.6, t1: 8.9, bg: 'cork', people: [CORK_T('paste')], cam: 'inL'},
  {sc: 2, t0: 8.9, t1: 11.0, bg: 'shelf', people: [CLOSE('teacher', {mood: 'happy'})], cam: 'inR'},
  {sc: 2, t0: 11.0, t1: 99, bg: 'class', people: [TE({x: 420, s: 1.3, mood: 'happy'}), {who: 'girl', x: 900, y: 940, s: 1.15, mood: 'happy'}, {who: 'boy', x: 1330, y: 940, s: 1.15, flip: true, mood: 'happy'}], cam: 'out'},
  // ---- Cảnh 3
  {sc: 3, t0: 0, t1: 3.0, bg: 'class', people: [TE({mood: 'smile'})], title: T(3), cam: 'inL'},
  {sc: 3, t0: 3.0, t1: 5.6, bg: 'plain', img: {src: 'quizizz_ai.png', w: 1500, h: 680}, cam: 'inR'},
  {sc: 3, t0: 5.6, t1: 9.4, bg: 'desk', people: [DESK_T('write')], cam: 'inL'},
  {sc: 3, t0: 9.4, t1: 11.1, bg: 'shelf', people: [CLOSE('girl', {mood: 'happy'})], cam: 'inR'},
  {sc: 3, t0: 11.1, t1: 99, bg: 'class', people: [TE({pose: 'point', mood: 'happy'})], cam: 'out'},
  // ---- Cảnh 4
  {sc: 4, t0: 0, t1: 2.1, bg: 'class', people: [{who: 'boy', x: 330, y: 940, s: 1.3, mood: 'happy'}, {who: 'girl', x: 700, y: 940, s: 1.2, flip: true, mood: 'happy'}], title: T(4), cam: 'inL'},
  {sc: 4, t0: 2.1, t1: 5.0, bg: 'plain', img: {src: 'blooket_2_play.png', w: 1330, h: 740}, cam: 'inR'},
  {sc: 4, t0: 5.0, t1: 7.3, bg: 'shelf', people: [TE({pose: 'point', mood: 'smile'})], cam: 'inL'},
  {sc: 4, t0: 7.3, t1: 9.1, bg: 'cork', people: [CORK_T('paste')], cam: 'inR'},
  {sc: 4, t0: 9.1, t1: 10.8, bg: 'cork', people: [CORK_T('point')], cam: 'inL'},
  {sc: 4, t0: 10.8, t1: 13.0, bg: 'cork', people: [CORK_T('point')], cam: 'inR'},
  {sc: 4, t0: 13.0, t1: 99, bg: 'class', people: [TE({x: 380, s: 1.3, mood: 'happy'}), {who: 'boy', x: 900, y: 940, s: 1.2, mood: 'happy'}, {who: 'girl', x: 1330, y: 940, s: 1.2, flip: true, mood: 'happy'}], cam: 'out'},
  // ---- Cảnh 5
  {sc: 5, t0: 0, t1: 3.5, bg: 'class', people: [TE({mood: 'smile'})], title: T(5), cam: 'inR'},
  {sc: 5, t0: 3.5, t1: 6.0, bg: 'plain', img: {src: 'linkedin_3_profile.png', w: 670, h: 744}, cam: 'inL'},
  {sc: 5, t0: 6.0, t1: 9.7, bg: 'desk', people: [DESK_T('write')], cam: 'inR'},
  {sc: 5, t0: 9.7, t1: 11.0, bg: 'shelf', people: [CLOSE('teacher', {mood: 'happy'})], cam: 'inL'},
  {sc: 5, t0: 11.0, t1: 99, bg: 'class', people: [TE({x: 420, s: 1.3, mood: 'happy'}), {who: 'girl', x: 930, y: 940, s: 1.15, mood: 'happy'}], cam: 'out'},
  // ---- Cảnh 6
  {sc: 6, t0: 0, t1: 3.0, bg: 'class', people: [TE({pose: 'wave', mood: 'happy'})], title: T(6), cam: 'inL'},
  {sc: 6, t0: 3.0, t1: 4.9, bg: 'plain', img: {src: 'fliki_2_workflow.png', w: 1280, h: 742}, cam: 'inR'},
  {sc: 6, t0: 4.9, t1: 7.2, bg: 'desk', people: [DESK_T('write')], cam: 'inL'},
  {sc: 6, t0: 7.2, t1: 9.1, bg: 'class', people: [{who: 'girl', x: 400, y: 940, s: 1.4, mood: 'happy'}, {who: 'boy', x: 860, y: 940, s: 1.3, flip: true, mood: 'happy'}], cam: 'inR'},
  {sc: 6, t0: 9.1, t1: 11.7, bg: 'shelf', people: [TE({pose: 'point', mood: 'smile'})], cam: 'inL'},
  {sc: 6, t0: 11.7, t1: 99, bg: 'shelf', people: [CLOSE('teacher', {mood: 'happy'})], cam: 'inR'},
  // ---- Cảnh 7
  {sc: 7, t0: 0, t1: 2.3, bg: 'class', people: [TE({pose: 'wave', mood: 'smile'})], title: T(7), cam: 'inL'},
  {sc: 7, t0: 2.3, t1: 5.7, bg: 'desk', people: [DESK_T('write')], cam: 'inR'},
  {sc: 7, t0: 5.7, t1: 8.4, bg: 'shelf', people: [CLOSE('teacher')], cam: 'inL'},
  {sc: 7, t0: 8.4, t1: 10.9, bg: 'class', people: [TE({pose: 'chin', mood: 'think'}), {who: 'boy', x: 1000, y: 940, s: 1.2, flip: true, mood: 'smile'}], cam: 'inR'},
  {sc: 7, t0: 10.9, t1: 99, bg: 'shelf', people: [CLOSE('teacher', {mood: 'happy'})], cam: 'inL'},
  // ---- Cảnh 8
  {sc: 8, t0: 0, t1: 5.4, bg: 'class', people: [TE({x: 380, s: 1.3, mood: 'smile'}), {who: 'boy', x: 610, y: 940, s: 1.1, mood: 'happy'}], cam: 'inL'},
  {sc: 8, t0: 5.4, t1: 8.0, bg: 'shelf', people: [CLOSE('teacher', {mood: 'happy'})], cam: 'inR'},
  {sc: 8, t0: 8.0, t1: 99, bg: 'class', people: [TE({x: 330, s: 1.25, pose: 'wave', mood: 'happy'}), {who: 'boy', x: 620, y: 940, s: 1.1, mood: 'happy'}, {who: 'girl', x: 840, y: 940, s: 1.05, flip: true, mood: 'happy'}], title: T(8), cam: 'out'},
];

const B = '#2563EB', S = '#0284C7', O = '#D97706', G = '#16A34A';
export const OVERLAYS: Overlay[] = [
  {kind: 'notes', sc: 2, t0: 3.0, t1: 8.9, items: [
    {num: '1', text: 'Môn học & Lớp', sub: 'Ví dụ: KHTN lớp 7', at: 3.2, color: S},
    {num: '2', text: 'Yêu cầu cụ thể', sub: 'Số câu, mức độ', at: 5.1, color: B},
    {num: '3', text: 'Phong cách mong muốn', sub: 'Giọng văn, cách trình bày', at: 6.8, color: O}]},
  {kind: 'chips', sc: 3, t0: 5.6, t1: 99, head: 'CÂU LỆNH MẪU', items: [
    {text: 'Tạo 10 câu hỏi trắc nghiệm', at: 6.0, color: S},
    {text: 'Môn KHTN lớp 7 – bài quang hợp', at: 7.3, color: B},
    {text: 'Mức độ nhận biết & thông hiểu', at: 9.5, color: O},
    {text: 'Kèm giải thích ngắn', at: 11.2, color: G}]},
  {kind: 'notes', sc: 4, t0: 7.3, t1: 13.0, items: [
    {num: '1', text: 'Dưới 15 từ', sub: 'Câu hỏi ngắn', at: 7.5, color: S},
    {num: '2', text: '4 đáp án ngắn gọn', sub: 'Dễ đọc nhanh', at: 9.2, color: B},
    {num: '3', text: 'Vui tươi, gần gũi THCS', sub: 'Từ ngữ thân thiện', at: 10.9, color: O}]},
  {kind: 'chips', sc: 5, t0: 6.0, t1: 99, head: 'CÂU LỆNH MẪU', items: [
    {text: 'Đoạn giới thiệu 5 dòng', at: 7.6, color: S},
    {text: 'Giáo viên Toán cấp 2', at: 8.6, color: B},
    {text: 'Chân thành & chuẩn mực', at: 9.9, color: O}]},
  {kind: 'chips', sc: 6, t0: 4.9, t1: 99, head: 'CÔNG THỨC MÔ TẢ', items: [
    {text: 'Chủ đề: chu trình nước', at: 5.0, color: S},
    {text: '+ Thời lượng 1 phút', at: 5.8, color: B},
    {text: '+ Hình ảnh tươi sáng', at: 9.2, color: O},
    {text: '+ Giọng chậm rãi', at: 10.4, color: G}]},
  {kind: 'chips', sc: 7, t0: 2.3, t1: 99, big: true, items: [
    {text: '1. Viết tiếng Việt tự nhiên như trò chuyện', at: 2.5, color: G},
    {text: '2. Luôn đọc lại & chỉnh sửa cho sát học sinh', at: 8.5, color: G}]},
  {kind: 'quote', sc: 8, t0: 0.2, t1: 5.4},
];
