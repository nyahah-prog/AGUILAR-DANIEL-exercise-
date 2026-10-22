import './App.css';
import Button from './component/button';
import Card from './component/ui/card';
import Form from './component/ui/form';
import Counter from './component/ui/counter';
import List from './component/ui/list';

function App() {
  return (
    <>
      <h1>Hello React</h1>
      <Button />
      <Card name="Card" description="Adan The Great" />
      <Form />
      <Counter />
      <List />
    </>
  );
}

export default App;