document.querySelector('#newsletter').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const body = 'Please subscribe ' + form.querySelector('input').value + ' to the Highland newsletter.';
  form.querySelector('output').textContent = 'Send the request in your email app or contact marketing@highlandlifespaces.com.';
  location.href = 'mailto:marketing@highlandlifespaces.com?subject=Newsletter%20request&body=' + encodeURIComponent(body);
});
