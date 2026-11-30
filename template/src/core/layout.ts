import {Aspect, Safe} from './types';
export const dims = (a: Aspect) => (a === '9:16' ? {w: 1080, h: 1920} : {w: 1920, h: 1080});
/**
 * VÙNG AN TOÀN (px, tính từ mép khung). Mọi chữ/icon quan trọng phải nằm trong [left, w-right] x [top, h-bottom].
 * 16:9: lề 5% (action-safe) + chừa dải phụ đề dưới.
 * 9:16: chừa đầu 12% (tên kênh/tiêu đề app), cuối 22% (mô tả, nút), phải 14% (nút tim/bình luận/chia sẻ).
 * subY = đường đáy của dải phụ đề; subMax = số ký tự tối đa mỗi dòng.
 */
export const safeFor = (a: Aspect): Safe =>
  a === '9:16'
    ? {left: 65, right: 150, top: 230, bottom: 420, subY: 1920 - 440, subMax: 24, subSize: 64}
    : {left: 120, right: 120, top: 80, bottom: 80, subY: 1080 - 70, subMax: 44, subSize: 52};
/** Khoảng trống dưới cùng dành cho phụ đề (preset đặt nội dung phía trên mức này). */
export const contentBottom = (a: Aspect, h: number, subtitles: boolean) => (a === '9:16' ? h - 560 : subtitles ? h - 190 : h - 80);
