mkdir -p zz-blob
gh run download 52072833763 -R litojace/element-arena -n blob-report-18 -D zz-blob
unzip -o -q zz-blob/report-19.zip 'resources/*' -d zz-r; for f in zz-r/resources/*.markdown; do echo "== CONTEXT $f"; cat "$f"; done; echo "== END"
