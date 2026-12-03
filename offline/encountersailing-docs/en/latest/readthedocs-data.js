var READTHEDOCS_DATA = {
    "programming_language": "words", 
    "user_analytics_code": null, 
    "docroot": "/home/docs/checkouts/readthedocs.org/user_builds/encountersailing/checkouts/latest/docs", 
    "global_analytics_code": "UA-17997319-1", 
    "source_suffix": ".md", 
    "api_host": "https://readthedocs.org", 
    "language": "en", 
    "builder": "mkdocs", 
    "project": "encountersailing", 
    "theme": "readthedocs", 
    "version": "latest", 
    "commit": "99490e3bf4734760fa29390f65843109df0514eb", 
    "page": null
}

// Old variables
var doc_version = "latest";
var doc_slug = "encountersailing";
var page_name = "None";
var html_theme = "readthedocs";

// mkdocs_page_input_path is only defined on the RTD mkdocs theme but it isn't 
// available on all pages (e.g. missing in search result)
if (typeof mkdocs_page_input_path !== "undefined") {
  READTHEDOCS_DATA["page"] = mkdocs_page_input_path.substr(
      0, mkdocs_page_input_path.lastIndexOf(READTHEDOCS_DATA.source_suffix));
}
