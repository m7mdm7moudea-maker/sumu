<?php

namespace App\Support;

use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

/**
 * Minimal dependency-free .xlsx reader: returns cached cell values (not formulas)
 * as rows keyed by column letter. Enough for one-off imports.
 */
class XlsxReader
{
    private ZipArchive $zip;

    /** @var list<string> */
    private array $sharedStrings = [];

    public function __construct(string $path)
    {
        $this->zip = new ZipArchive;
        if ($this->zip->open($path) !== true) {
            throw new RuntimeException("Cannot open {$path}");
        }

        $xml = $this->zip->getFromName('xl/sharedStrings.xml');
        if ($xml !== false) {
            foreach ($this->load($xml)->si as $si) {
                $text = '';
                foreach ($si->xpath('.//*[local-name()="t"]') as $t) {
                    $text .= (string) $t;
                }
                $this->sharedStrings[] = $text;
            }
        }
    }

    /** @return list<array<string, string>> */
    public function sheet(string $name): array
    {
        $workbook = $this->load($this->zip->getFromName('xl/workbook.xml'));
        $rels = $this->load($this->zip->getFromName('xl/_rels/workbook.xml.rels'));

        $rid = null;
        foreach ($workbook->sheets->sheet as $sheet) {
            if ((string) $sheet['name'] === $name) {
                $rid = (string) $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
            }
        }
        if ($rid === null) {
            throw new RuntimeException("Sheet not found: {$name}");
        }

        $target = null;
        foreach ($rels->Relationship as $rel) {
            if ((string) $rel['Id'] === $rid) {
                $target = ltrim(preg_replace('#^/?xl/#', '', (string) $rel['Target']), '/');
            }
        }

        $sheetXml = $this->load($this->zip->getFromName('xl/'.$target));
        $rows = [];
        foreach ($sheetXml->sheetData->row as $row) {
            $cells = [];
            foreach ($row->c as $c) {
                $col = preg_replace('/\d+/', '', (string) $c['r']);
                $value = isset($c->v) ? (string) $c->v : '';
                if ((string) $c['t'] === 's') {
                    $value = $this->sharedStrings[(int) $value] ?? '';
                } elseif ((string) $c['t'] === 'inlineStr') {
                    $value = (string) $c->is->t;
                }
                $cells[$col] = $value;
            }
            $rows[] = $cells;
        }

        return $rows;
    }

    private function load(string|false $xml): SimpleXMLElement
    {
        if ($xml === false) {
            throw new RuntimeException('Invalid xlsx structure');
        }

        return new SimpleXMLElement($xml);
    }
}
