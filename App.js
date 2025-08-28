import { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity,
  FlatList,
  Alert,
  SafeAreaView,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

const { width } = Dimensions.get('window');

export default function App() {
  const [tarefa, setTarefa] = useState('');
  const [tarefas, setTarefas] = useState([]);

  // Buscar tarefas salvas quando o app abre
  useEffect(() => {
    carregarTarefas();
  }, []);

  // Função para carregar tarefas do AsyncStorage
  const carregarTarefas = async () => {
    try {
      const tarefasSalvas = await AsyncStorage.getItem('tarefas');
      if (tarefasSalvas) {
        setTarefas(JSON.parse(tarefasSalvas));
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar as tarefas');
    }
  };

  // Função para salvar tarefas no AsyncStorage
  const salvarTarefas = async (novasTarefas) => {
    try {
      await AsyncStorage.setItem('tarefas', JSON.stringify(novasTarefas));
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar as tarefas');
    }
  };

  // Função para adicionar uma nova tarefa
  const adicionarTarefa = async () => {
    if (tarefa.trim() === '') {
      Alert.alert('Atenção', 'Digite uma tarefa primeiro!');
      return;
    }

    const novaTarefa = {
      id: Date.now().toString(),
      texto: tarefa.trim(),
      data: new Date().toLocaleDateString('pt-BR')
    };

    const novasTarefas = [...tarefas, novaTarefa];
    setTarefas(novasTarefas);
    await salvarTarefas(novasTarefas);
    setTarefa('');
    Alert.alert('Sucesso', 'Tarefa adicionada com sucesso!');
  };

  // Função para remover uma tarefa
  const removerTarefa = (id) => {
    Alert.alert(
      'Confirmar',
      'Deseja realmente excluir esta tarefa?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const novasTarefas = tarefas.filter(item => item.id !== id);
            setTarefas(novasTarefas);
            await salvarTarefas(novasTarefas);
          }
        }
      ]
    );
  };

  // Função para limpar todas as tarefas
  const limparTudo = () => {
    Alert.alert(
      'Confirmar',
      'Deseja realmente apagar todas as tarefas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Apagar Tudo',
          style: 'destructive',
          onPress: async () => {
            setTarefas([]);
            await AsyncStorage.removeItem('tarefas');
            Alert.alert('Sucesso', 'Todas as tarefas foram removidas!');
          }
        }
      ]
    );
  };

  // Componente para renderizar cada tarefa
  const renderizarTarefa = ({ item }) => (
    <View style={styles.itemTarefa}>
      <View style={styles.conteudoTarefa}>
        <Text style={styles.textoTarefa}>{item.texto}</Text>
        <Text style={styles.dataTarefa}>{item.data}</Text>
      </View>
      <TouchableOpacity 
        style={styles.botaoRemover}
        onPress={() => removerTarefa(item.id)}
      >
        <Text style={styles.textoBotaoRemover}>✗</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <View style={styles.cabecalho}>
        <Text style={styles.titulo}>📝 Lista de Tarefas</Text>
        <Text style={styles.subtitulo}>
          {tarefas.length} {tarefas.length === 1 ? 'tarefa' : 'tarefas'}
        </Text>
      </View>

      <View style={styles.formulario}>
        <TextInput
          style={styles.input}
          placeholder="Digite uma nova tarefa..."
          value={tarefa}
          onChangeText={setTarefa}
          multiline
        />
        <TouchableOpacity style={styles.botaoAdicionar} onPress={adicionarTarefa}>
          <Text style={styles.textoBotao}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {tarefas.length > 0 && (
        <TouchableOpacity style={styles.botaoLimpar} onPress={limparTudo}>
          <Text style={styles.textoBotaoLimpar}>🗑️ Limpar Tudo</Text>
        </TouchableOpacity>
      )}

      {tarefas.length === 0 ? (
        <View style={styles.mensagemVazia}>
          <Text style={styles.textoVazio}>📋</Text>
          <Text style={styles.tituloVazio}>Nenhuma tarefa ainda</Text>
          <Text style={styles.subtituloVazio}>
            Adicione sua primeira tarefa usando o campo acima
          </Text>
        </View>
      ) : (
        <FlatList
          data={tarefas}
          keyExtractor={(item) => item.id}
          renderItem={renderizarTarefa}
          style={styles.lista}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingTop: 20,
  },
  cabecalho: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 5,
  },
  subtitulo: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  formulario: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 15,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    backgroundColor: '#fff',
    marginRight: 10,
    maxHeight: 80,
  },
  botaoAdicionar: {
    backgroundColor: '#3498db',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  textoBotao: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoLimpar: {
    backgroundColor: '#e74c3c',
    marginHorizontal: 20,
    marginBottom: 15,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoBotaoLimpar: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  lista: {
    flex: 1,
    paddingHorizontal: 20,
  },
  itemTarefa: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 10,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  conteudoTarefa: {
    flex: 1,
  },
  textoTarefa: {
    fontSize: 16,
    color: '#2c3e50',
    marginBottom: 5,
  },
  dataTarefa: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  botaoRemover: {
    backgroundColor: '#e74c3c',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  textoBotaoRemover: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mensagemVazia: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  textoVazio: {
    fontSize: 80,
    marginBottom: 20,
  },
  tituloVazio: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtituloVazio: {
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
    lineHeight: 24,
  },
});