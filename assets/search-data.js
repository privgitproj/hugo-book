'use strict';

(function () {
  const indexCfg = {{ with i18n "bookSearchConfig" }}
    {{ . }};
  {{ else }}
   {};
  {{ end }}
  
  indexCfg.doc = {
    id: 'id',
    field: ['title', 'content'],
    store: ['title', 'href', 'section', 'content', 'version', 'book'],
  };

  const index = FlexSearch.create('balance', indexCfg);
  window.bookSearchIndex = index;

  {{ range $index, $page := where (where .Site.Pages "Section" "in" (slice "manual" "quick_start")) "Kind" "in" (slice "page" "section") }}
  {{ if $page.Content }}

  {{$path := split .Dir "/"}}
  {{$book := index $path 0}}
  
  {{$version := ""}}
  {{ if (fileExists "manual_history/version.json") }}
    {{$versionInfo := getJSON "content/manual_history/version.json"}}
    {{$version = $versionInfo.main}}
  {{end}}
  
  
  index.add({
    'id': {{ $index }},
    'href': '{{ $page.RelPermalink }}',
    'book': '{{$book}}',
    'version': {{if in (slice "manual" "manual_history") $book}}'{{$version}}'{{else}}''{{end}},
    'title': {{ (partial "docs/title" $page) | jsonify }},
    'section': {{ (partial "docs/title" $page.Parent) | jsonify }},
    'content': {{ $page.Plain | jsonify }}
  });
  {{- end -}}
  {{- end -}}
})();
