'use strict';

{{ $searchDataFile := printf "%s.search-data.js" .Language.Lang }}
{{ $searchData := resources.Get "search-data.js" | resources.ExecuteAsTemplate $searchDataFile . | resources.Minify | resources.Fingerprint }}

(function () {
  const input = document.querySelector('.book-search input');
  const results = document.querySelector('#book-search-results');

  if (!input) {
    return
  }

  input.addEventListener('focus', init);
  input.addEventListener('keyup', search);

  document.addEventListener('keypress', focusSearchFieldOnKeyPress);

  /**
   * @param {Event} event
   */
  function focusSearchFieldOnKeyPress(event) {
    if (input === document.activeElement) {
      return;
    }

    const characterPressed = String.fromCharCode(event.charCode);
    if (!isHotkey(characterPressed)) {
      return;
    }

    input.focus();
    event.preventDefault();
  }

  /**
   * @param {String} character
   * @returns {Boolean} 
   */
  function isHotkey(character) {
    const dataHotkeys = input.getAttribute('data-hotkeys') || '';
    return dataHotkeys.indexOf(character) >= 0;
  }

  function init() {
    input.removeEventListener('focus', init); // init once
    input.required = true;

    loadScript('{{ "flexsearch.min.js" | absURL }}');
    loadScript('{{ (path.Base $searchData.RelPermalink) | absURL}}', function () {
      input.required = false;
      search();
    });
  }

  function search() {
    while (results.firstChild) {
      results.removeChild(results.firstChild);
    }

    if (!input.value) {
      return;
    }
    const [curBook] = window.location.pathname.slice(1).split('/') || []
    const queryVersion = window.curVersion === window.mainVersion ? '' : window.curVersion;

    const searchHits = window.bookSearchIndex.search(input.value, {
      where: {
        book: curBook,
        version: queryVersion
      }
    });

    const LiNode = element('<li><a href><div class="title-wrap"><div class="left-line"></div><div class="title"></div></div></a></li>');
    searchHits.forEach(function (page) {
      const li = LiNode.cloneNode(true);
      const a = li.querySelector('a');
      const title = a.querySelector(".title");
      a.href = page.href;

      const matchVal = new RegExp(input.value, 'g')
      title.innerHTML = page.title.replace(matchVal, `<strong>${input.value}</strong>`);

      const idx = page.content && page.content.indexOf(input.value)
      if(idx !== -1){
        const description = element('<div class="description"></div>')
        const maxLength = 40; //默认展示结果为2行，约40字
        const fillLen = Math.floor(maxLength - input.value.length) //填充字符数
        const randomVal = Math.round(fillLen * Math.random())
        const startIdx = idx - randomVal
        const sunstrString = page.content.substr( startIdx > 0 ? startIdx : 0 , 100) //截取100个字，css控制显示2行
        description.innerHTML = sunstrString.replace(matchVal, `<strong>${input.value}</strong>`);
        a.appendChild(description)
      }
      
      results.appendChild(li);
    });
  }

  /**
   * @param {String} src 
   * @param {Function} callback 
   */
  function loadScript(src, callback) {
    const script = document.createElement('script');
    script.defer = true;
    script.async = false;
    script.src = src;
    script.onload = callback;

    document.head.appendChild(script);
  }

  /**
   * @param {String} content
   * @returns {Node}
   */
  function element(content) {
    const div = document.createElement('div');
    div.innerHTML = content;
    return div.firstChild;
  }
})();
