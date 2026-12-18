require "bibtex"
module Jekyll
  class ModernPapers < Generator
    def generate(site)
      bib = BibTeX.open(site.in_source_dir("_bibliography/papers.bib"))
      site.data["papers"] = bib.entries.transform_values do |entry|
        {
          "title" => entry.title.to_s, "pdf" => entry[:pdf].to_s, "code" => entry[:code].to_s,
          "year" => entry.year.to_s,
          "authors" => entry.author.map { |person| [person.first, person.last].join(" ").delete("†*") }
        }
      end
    end
  end
end
