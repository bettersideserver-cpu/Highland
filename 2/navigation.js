(() => {
  const directory = document.querySelector('#directory');
  document.querySelector('.menu-toggle').addEventListener('click', () => directory.showModal());
  directory.querySelector('nav').addEventListener('click', event => {
    if (event.target.closest('a')) directory.close();
  });
})();
