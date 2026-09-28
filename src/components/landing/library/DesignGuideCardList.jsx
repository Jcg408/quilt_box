function DesignGuideCardList({ tutorialTopics }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {tutorialTopics.map((topic) => (
        <a
          key={topic.title}
          href={topic.path}
          className="rounded-3xl border border-slate-200 bg-slate-50 p-6 transition hover:border-theme-blue hover:bg-white hover:shadow-lg"
        >
          <h3 className="mb-3 text-xl font-semibold text-slate-900">{topic.title}</h3>
          <p className="text-sm leading-6 text-slate-700">{topic.description}</p>
        </a>
      ))}
    </div>
  );
}

export default DesignGuideCardList;
