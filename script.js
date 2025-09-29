let jsonData = [];

// Carregar JSON externo
fetch('tabela-aliquota-icms.json')
    .then(response => response.json())
    .then(data => {
        jsonData = data;
        renderFullTable();
    })
    .catch(error => console.error('Erro ao carregar JSON:', error));

// Função para converter JSON em tabela HTML
function renderFullTable(origemBusca, destinoBusca) {
    // Criar cabeçalho da tabela com todos os estados destino
    let html = `
    <div class="table-container">
        <div class="table-header">
            <p>De/Para</p>`;
            // Adiciona todas as colunas de estados destino
            jsonData.forEach(dest =>  {
                let headerClass = (dest["estado-sigla-destino"] === destinoBusca) ? "pesquisa-aliquota" : "";
                html += `<p class="${headerClass}">${dest["estado-sigla-destino"]}</p>`
            });
            html += `
        </div>
        <div class="table-body">`;
            // Pegar todos os estados de origem (assumindo que todos os arrays têm os mesmos estados)
            const estadosSiglaOrigem = jsonData[0].aliquota.map(item => item["estado-sigla-origem"]);
            
            // Preencher linhas
            estadosSiglaOrigem.forEach(estado => {
                let origemClass = (estado === origemBusca) ? "pesquisa-aliquota" : ""
                html += `<div><p class="${origemClass}">${estado}</p>`;

                jsonData.forEach(dest => {
                    // Encontrar a alíquota correspondente
                    const item = dest.aliquota.find(a => a["estado-sigla-origem"] === estado);
                    let aliquota = item ? item["aliquota-origem"] : "-"

                    let classes = "";
                    //Verifica se a celula onde origem e destino são iguais
                    if(dest["estado-sigla-destino"] === estado) classes += "highlight";
                    if(estado ===origemBusca && dest["estado-sigla-destino"] === destinoBusca) classes += " pesquisa-aliquota";

                    html += `<p class="${classes.trim()}">${aliquota}</p>`;
                });

                html += `</div>`;
            });
            
            html += `                    
        </div>
    </table>`;

    document.getElementById('tabela').innerHTML = html;
}

// Evento do botão Buscar
document.getElementById("buscar").addEventListener("click", () => {
    const origem = document.getElementById("estados-siglas-origem").value;
    const destino = document.getElementById("estados-siglas-destino").value;
    renderFullTable(origem, destino);

    const estadoDestino = jsonData.find(dest => dest["estado-sigla-destino"] === destino);
    if (!estadoDestino) {
        document.getElementById("resultado").innerText = "Destino não escontrado";
        return
    } 

    const item = estadoDestino.aliquota.find(a => a["estado-sigla-origem"] === origem);
    const aliquota = item ? item["aliquota-origem"] : null;

    if (aliquota) {
        document.getElementById("resultado").innerText = 
        `A alíquota do ICMS de ${item["estado-nome-origem"]} para ${estadoDestino["estado-nome-destino"]} é de ${aliquota}.`;
    } else {
        document.getElementById("resultado").innerText = `Alíquota não encontrada para a rota de ${item["estado-nome-origem"]} para ${estadoDestino["estado-nome-destino"]}.`;
    }
});