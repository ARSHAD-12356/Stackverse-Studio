// FAQ accordion (one open at a time), as on the live site, plus keyboard + aria-expanded.
import $ from 'jquery';

export function initFaq() {
  const close = ($item) => {
    $item.removeClass('active').find('.tl-faq-answer').css('max-height', 0);
    $item.find('.tl-faq-question').attr('aria-expanded', 'false');
  };

  const toggle = function () {
    const $current = $(this).closest('.tl-single-faq');
    const $answer = $current.find('.tl-faq-answer');

    if ($current.hasClass('active')) {
      close($current);
    } else {
      $('.tl-single-faq.active').each(function () { close($(this)); });
      $current.addClass('active');
      $answer.css('max-height', $answer[0].scrollHeight + 'px');
      $(this).attr('aria-expanded', 'true');
    }
  };

  $('.tl-faq-question')
    .on('click', toggle)
    .on('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle.call(this);
      }
    });
}
