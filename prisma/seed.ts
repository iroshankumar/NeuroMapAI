import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing old data...');
  await prisma.node.deleteMany();
  await prisma.topic.deleteMany();

  console.log('Seeding massive ML/DL tree...');

  const topic = await prisma.topic.create({
    data: {
      title: 'ML and DL Notes',
      description: 'Comprehensive mind map covering Machine Learning, Deep Learning, Computer Vision, and Natural Language Processing.',
      category: 'Artificial Intelligence',
    }
  });

  const createNode = async (title: string, parentId: string | null = null, details: any = {}) => {
    return prisma.node.create({
      data: {
        topicId: topic.id,
        parentId,
        title,
        ...details
      }
    });
  };

  // 0. Root
  const root = await createNode('AI & Machine Learning Universe');

  // 1. Machine Learning
  const ml = await createNode('Machine Learning', root.id, {
    definition: 'A subset of AI that allows systems to learn from data and improve without explicit programming.',
    realWorldExample: 'Netflix recommending movies based on your watch history.',
    useCases: 'Recommendation systems, Fraud detection, Predictive maintenance.'
  });

  const supervised = await createNode('Supervised Learning', ml.id, {
    definition: 'Learning using labeled datasets to train algorithms that classify data or predict outcomes.'
  });
  
  const unsupervised = await createNode('Unsupervised Learning', ml.id, {
      definition: 'Learning patterns from unlabeled data without human supervision.'
  });

  // Supervised Children
  const supervisedAlgorithms = [
    'KNN', 'Perceptron', 'Linear Regression', 'Logistic Regression', 
    'General Linear Models', 'Generative Learning', 'Support Vector Machines', 
    'Empirical Risk Minimization', 'Decision Trees', 'Bagging', 'Boosting', 'Metrics'
  ];

  for (const algo of supervisedAlgorithms) {
    if (algo === 'Linear Regression') {
       await createNode(algo, supervised.id, {
          definition: 'A linear approach to modeling the relationship between a scalar response and one or more explanatory variables.',
          keyFormulas: 'y = mx + c',
          prosCons: 'Pros: Simple, interpretable. Cons: Assumes linearity, sensitive to outliers.'
       });
    } else {
       await createNode(algo, supervised.id);
    }
  }

  // Unsupervised Children
  const unsupervisedAlgorithms = ['KMeans', 'Hierarchical Clustering', 'Gaussian Mixture Models', 'DBSCAN', 'Anomaly Detection'];
  for (const algo of unsupervisedAlgorithms) {
    await createNode(algo, unsupervised.id);
  }

  // 2. Deep Learning
  const dl = await createNode('Deep Learning', root.id, {
    definition: 'A subset of ML based on artificial neural networks with multiple layers (deep networks).'
  });
  const dlTopics = ['Neural Networks', 'Optimization', 'Activation Functions', 'Weight Initialization Strategies', 'Regularization', 'Practical Aspects', 'Autoencoders'];
  for (const t of dlTopics) {
    await createNode(t, dl.id);
  }

  // 3. Computer Vision
  const cv = await createNode('Computer Vision', root.id, {
     definition: 'A field of AI that enables computers to derive meaningful information from digital images and videos.'
  });
  
  const cnn = await createNode('Understanding CNNs', cv.id);
  ['CNN Interpretability', 'Class Activation Maps (CAM)', 'Grad-CAM', 'Integrated Gradients'].forEach(async (t) => {
    await createNode(t, cnn.id);
  });

  const objDetection = await createNode('Object Detection', cv.id);
  ['YOLO Family', 'R-CNN Family'].forEach(async (t) => {
    await createNode(t, objDetection.id);
  });


  // 4. NLP
  const nlp = await createNode('Natural Language Processing', root.id, {
    definition: 'The application of computational techniques to the analysis and synthesis of natural language and speech.'
  });
  const nlpTopics = ['Word2Vec', 'Sequence Models (RNN, LSTM)', 'Transformers', 'BERT', 'GPT'];
  for (const t of nlpTopics) {
    await createNode(t, nlp.id);
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
