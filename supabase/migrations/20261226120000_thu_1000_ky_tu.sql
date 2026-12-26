-- Lời chúc dài tối đa 1000 ký tự (trước là 300). Đi cùng limits.message trong js/keepsakes.js
alter table public.letters
  drop constraint letters_message_check,
  add constraint letters_message_check check (char_length(message) between 1 and 1000);
